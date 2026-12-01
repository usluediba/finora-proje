import { useRef, useState } from 'react';
import { Database, Download, FileJson, FlaskConical, Palette, Save, Trash2, Upload, UserRound } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import Button from '../components/ui/Button';
import Field from '../components/ui/Field';
import Segmented from '../components/ui/Segmented';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import { Card, CardBody, CardHeader } from '../components/ui/Card';
import { useFinance } from '../hooks/useFinance';
import { useToast } from '../hooks/useToast';
import { CURRENCIES, LIMITS, STORAGE_KEYS } from '../utils/constants';
import { validatePreferences } from '../utils/validation';
import { buildBackup, parseBackup } from '../services/financeService';
import { isStorageAvailable } from '../services/storage';
import { downloadFile, transactionsToCsv } from '../utils/csv';
import { todayKey } from '../utils/date';

function storageSize() {
  try {
    return Object.values(STORAGE_KEYS).reduce((s, k) => s + (localStorage.getItem(k)?.length ?? 0), 0);
  } catch {
    return 0;
  }
}

export default function Settings() {
  const finance = useFinance();
  const { preferences, updatePreferences, transactions, budgets, hasDemoData } = finance;
  const toast = useToast();
  const fileRef = useRef(null);
  const [profile, setProfile] = useState({
    userName: preferences.userName,
    email: preferences.email,
    budgetWarningThreshold: preferences.budgetWarningThreshold,
  });
  const [errors, setErrors] = useState({});
  const [confirm, setConfirm] = useState(null); // 'reset' | { type: 'import', data }

  const dirty =
    profile.userName !== preferences.userName ||
    profile.email !== preferences.email ||
    Number(profile.budgetWarningThreshold) !== preferences.budgetWarningThreshold;

  const saveProfile = (e) => {
    e.preventDefault();
    const { valid, errors: errs } = validatePreferences(profile);
    setErrors(errs);
    if (!valid) return;
    updatePreferences({
      userName: profile.userName.trim(),
      email: profile.email.trim(),
      budgetWarningThreshold: Number(profile.budgetWarningThreshold),
    });
    toast.success('Profil bilgileri kaydedildi.');
  };

  const exportJson = () => {
    downloadFile(buildBackup({ transactions, budgets, preferences }), `finora-yedek-${todayKey()}.json`, 'application/json');
    toast.success('Yedek dosyası indirildi.');
  };

  const onFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) return toast.error('Dosya 5 MB sınırını aşıyor.');
    const result = parseBackup(await file.text());
    if (!result.ok) return toast.error(result.error);
    setConfirm({ type: 'import', data: result.data });
  };

  const budgetCount = Object.keys(budgets).length;
  const kb = (storageSize() / 1024).toFixed(1);

  return (
    <>
      <PageHeader title="Ayarlar" description="Profil, görünüm ve veri yönetimi tercihleriniz." />
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader icon={UserRound} title="Profil" subtitle="Üst panelde görünen kullanıcı bilgileri" />
          <CardBody>
            <form onSubmit={saveProfile} noValidate className="space-y-4">
              <Field label="Ad Soyad" error={errors.userName}>
                {({ id, invalid, describedBy }) => (
                  <input
                    id={id}
                    className={`input ${invalid ? 'input-error' : ''}`}
                    value={profile.userName}
                    maxLength={LIMITS.MAX_NAME}
                    onChange={(e) => setProfile((p) => ({ ...p, userName: e.target.value }))}
                    aria-invalid={invalid}
                    aria-describedby={describedBy}
                  />
                )}
              </Field>
              <Field label="E-posta (isteğe bağlı)" error={errors.email}>
                {({ id, invalid, describedBy }) => (
                  <input
                    id={id}
                    type="email"
                    className={`input ${invalid ? 'input-error' : ''}`}
                    placeholder="ornek@eposta.com"
                    value={profile.email}
                    onChange={(e) => setProfile((p) => ({ ...p, email: e.target.value }))}
                    aria-invalid={invalid}
                    aria-describedby={describedBy}
                  />
                )}
              </Field>
              <Field
                label={`Bütçe uyarı eşiği: %${profile.budgetWarningThreshold}`}
                error={errors.budgetWarningThreshold}
                hint="Harcama bu orana ulaştığında uyarı gösterilir."
              >
                {({ id }) => (
                  <input
                    id={id}
                    type="range"
                    min={50}
                    max={100}
                    step={5}
                    className="w-full accent-brand-500"
                    value={profile.budgetWarningThreshold}
                    onChange={(e) => setProfile((p) => ({ ...p, budgetWarningThreshold: Number(e.target.value) }))}
                  />
                )}
              </Field>
              <div className="flex justify-end">
                <Button type="submit" icon={Save} disabled={!dirty}>
                  Kaydet
                </Button>
              </div>
            </form>
          </CardBody>
        </Card>

        <Card>
          <CardHeader icon={Palette} title="Görünüm ve para birimi" subtitle="Değişiklikler anında uygulanır" />
          <CardBody className="space-y-5">
            <div>
              <p className="label">Tema</p>
              <Segmented
                label="Tema"
                value={preferences.theme}
                onChange={(theme) => updatePreferences({ theme })}
                options={[
                  { value: 'dark', label: 'Koyu' },
                  { value: 'light', label: 'Açık' },
                ]}
              />
            </div>
            <div>
              <label htmlFor="currency" className="label">
                Para birimi
              </label>
              <select
                id="currency"
                className="input"
                value={preferences.currency}
                onChange={(e) => {
                  updatePreferences({ currency: e.target.value });
                  toast.info('Para birimi güncellendi. Tutarlar dönüştürülmez, yalnızca simge değişir.');
                }}
              >
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          </CardBody>
        </Card>

        <Card className="xl:col-span-2">
          <CardHeader
            icon={Database}
            title="Veri yönetimi"
            subtitle={`Veriler bu tarayıcının LocalStorage alanında saklanır${isStorageAvailable() ? '' : ' (şu an erişilemiyor — oturum belleği kullanılıyor)'}.`}
          />
          <CardBody className="space-y-6">
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl border border-line bg-surface-2/60 p-4">
                <p className="text-[11px] text-muted">İşlem</p>
                <p className="text-lg font-bold text-fg">{transactions.length}</p>
              </div>
              <div className="rounded-xl border border-line bg-surface-2/60 p-4">
                <p className="text-[11px] text-muted">Bütçe (ay)</p>
                <p className="text-lg font-bold text-fg">{budgetCount}</p>
              </div>
              <div className="rounded-xl border border-line bg-surface-2/60 p-4">
                <p className="text-[11px] text-muted">Kullanılan alan</p>
                <p className="text-lg font-bold text-fg">{kb} KB</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" icon={Download} onClick={exportJson}>
                JSON yedeği indir
              </Button>
              <Button variant="secondary" icon={Upload} onClick={() => fileRef.current?.click()}>
                Yedekten geri yükle
              </Button>
              <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={onFile} />
              <Button
                variant="secondary"
                icon={FileJson}
                disabled={!transactions.length}
                onClick={() => {
                  downloadFile(transactionsToCsv(transactions), `finora-islemler-${todayKey()}.csv`, 'text/csv');
                  toast.success('İşlemler CSV olarak indirildi.');
                }}
              >
                CSV dışa aktar
              </Button>
            </div>

            <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4">
              <div className="flex items-start gap-3">
                <FlaskConical className="mt-0.5 size-5 shrink-0 text-amber-400" />
                <div className="flex-1">
                  <p className="text-sm font-semibold text-fg">Örnek veri</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    Uygulamayı denemek için son 6 aya ait örnek işlemler yükler. Örnek kayıtlar "Örnek" etiketiyle
                    işaretlenir, sayfanın üstünde uyarı gösterilir ve kendi verilerinize dokunulmadan tek tıkla kaldırılabilir.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        finance.loadSampleData();
                        toast.info('Örnek veriler yüklendi.');
                      }}
                    >
                      {hasDemoData ? 'Örnek veriyi yenile' : 'Örnek veri yükle'}
                    </Button>
                    {hasDemoData && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          finance.removeSampleData();
                          toast.success('Örnek veriler kaldırıldı.');
                        }}
                      >
                        Örnek veriyi kaldır
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3 rounded-xl border border-rose-500/30 bg-rose-500/5 p-4 sm:flex-row sm:items-center">
              <div className="flex-1">
                <p className="text-sm font-semibold text-fg">Tüm verileri sıfırla</p>
                <p className="mt-1 text-xs text-muted">İşlemler, bütçeler ve tercihler kalıcı olarak silinir. Önce yedek almanız önerilir.</p>
              </div>
              <Button variant="danger" icon={Trash2} onClick={() => setConfirm('reset')}>
                Verileri sıfırla
              </Button>
            </div>
          </CardBody>
        </Card>
      </div>

      <ConfirmDialog
        open={confirm === 'reset'}
        title="Tüm verileri sıfırla"
        confirmLabel="Evet, sıfırla"
        message="Bu işlem geri alınamaz. Tüm işlemleriniz, bütçeleriniz ve tercihleriniz silinecek."
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          finance.resetAll();
          setProfile({ userName: 'Kullanıcı', email: '', budgetWarningThreshold: 80 });
          setConfirm(null);
          toast.success('Tüm veriler silindi.');
        }}
      />
      <ConfirmDialog
        open={confirm?.type === 'import'}
        title="Yedekten geri yükle"
        confirmLabel="Geri yükle"
        danger={false}
        message={
          confirm?.type === 'import' &&
          `Yedekte ${confirm.data.transactions.length} işlem ve ${Object.keys(confirm.data.budgets).length} aylık bütçe bulundu. Mevcut verilerinizin yerini alacak. Devam edilsin mi?`
        }
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          finance.importData(confirm.data);
          setProfile({
            userName: confirm.data.preferences.userName,
            email: confirm.data.preferences.email,
            budgetWarningThreshold: confirm.data.preferences.budgetWarningThreshold,
          });
          setConfirm(null);
          toast.success('Yedek başarıyla geri yüklendi.');
        }}
      />
    </>
  );
}

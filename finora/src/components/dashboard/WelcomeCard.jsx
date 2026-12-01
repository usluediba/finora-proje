import { ArrowDownCircle, ArrowUpCircle, FlaskConical, PiggyBank } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Button from '../ui/Button';
import { useUI } from '../../hooks/useUI';
import { useFinance } from '../../hooks/useFinance';
import { useToast } from '../../hooks/useToast';

export default function WelcomeCard() {
  const { openCreate } = useUI();
  const { loadSampleData, preferences } = useFinance();
  const toast = useToast();
  const navigate = useNavigate();
  return (
    <div className="card relative overflow-hidden p-6 sm:p-8">
      <div className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-brand-600/25 blur-3xl" />
      <div className="relative max-w-2xl">
        <p className="text-xs font-semibold tracking-wider text-brand-400 uppercase">Hoş geldiniz</p>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-fg sm:text-3xl">
          Merhaba {preferences.userName.split(' ')[0]}, finanslarınızı yönetmeye başlayalım.
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Henüz bir işlem kaydı yok. İlk gelir veya giderinizi ekleyin; kartlar ve grafikler yalnızca sizin girdiğiniz
          verilerle oluşturulur. Tüm veriler bu tarayıcıda saklanır.
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          <Button icon={ArrowUpCircle} onClick={() => openCreate('income')}>
            Gelir ekle
          </Button>
          <Button icon={ArrowDownCircle} variant="secondary" onClick={() => openCreate('expense')}>
            Gider ekle
          </Button>
          <Button icon={PiggyBank} variant="secondary" onClick={() => navigate('/butce')}>
            Bütçe belirle
          </Button>
          <Button
            icon={FlaskConical}
            variant="ghost"
            onClick={() => {
              loadSampleData();
              toast.info('Örnek veriler yüklendi. Ayarlardan veya üstteki banttan kaldırabilirsiniz.');
            }}
          >
            Örnek veriyle dene
          </Button>
        </div>
      </div>
    </div>
  );
}

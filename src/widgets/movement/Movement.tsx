import Link from "next/link";
import { Container, SectionTitle } from "@/shared/ui/kit";
import { IconCrown, IconMic, IconPager, IconPassport, IconSafe, IconSwap } from "@/shared/ui/icons";

const CARDS = [
  { href: "/club", icon: IconCrown, title: "Ранги", text: "Новенький → Пехота → Бригадир → Авторитет → OG. Авторитет копится за выезды, сходки, премьеры и друзей.", tag: "5 ступеней" },
  { href: "/club", icon: IconPassport, title: "Паспорт ОПГ", text: "Ник, город, альбом жизни и фото. Живой QR для входа на концерт и картинка для сторис.", tag: "+50 за выдачу" },
  { href: "/club", icon: IconSafe, title: "Общак", text: "Фишки — внутренняя валюта. Ставки на трансферы, ранний доступ к билетам, мерч для своих.", tag: "Фишки" },
  { href: "/artist", icon: IconPager, title: "Пейджер", text: "Короткие сообщения от Буды прямо в Telegram: «родные, через час премьера». Без шума и алгоритмов.", tag: "Telegram" },
  { href: "/listen", icon: IconMic, title: "1000 Freestyle", text: "Сезонный конкурс фристайлов на бит с премьеры. Топ-10 и победитель попадают в эфир.", tag: "до 2 000" },
  { href: "/club", icon: IconSwap, title: "Трансферы", text: "Угадай следующий фит по слуху. Ставка в Фишках, верный ответ даёт ×3.", tag: "+200" },
];

export function Movement() {
  return (
    <section id="dvizh" className="relative scroll-mt-28 overflow-hidden py-20 sm:py-28">
      <Container>
        <SectionTitle kicker="Раздел 02 · между релизами" title={<>Движ</>} ghost="/img/buda4.jpg">
          Чем заняться, пока ждём альбом. Каждое действие двигает тебя по рангам.
        </SectionTitle>
        <div className="relative z-10 mt-12 grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-3">
          {CARDS.map(({ href, icon: I, title, text, tag }) => (
            <Link key={title} href={href} className="group flex min-h-[220px] flex-col bg-bg p-6 transition-colors hover:bg-surface">
              <div className="flex items-start justify-between">
                <I width={28} height={28} className="text-accent" />
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">{tag}</span>
              </div>
              <h3 className="font-head mt-auto pt-10 text-[26px] leading-none">{title}</h3>
              <p className="mt-3 text-[14px] leading-relaxed text-muted">{text}</p>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}

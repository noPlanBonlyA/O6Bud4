import { Hero } from "@/widgets/hero/Hero";
import { CallCity } from "@/widgets/call-city/CallCity";
import { Movement } from "@/widgets/movement/Movement";
import { QuoteBand } from "@/widgets/quote-band/QuoteBand";
import { FilmStrip } from "@/widgets/film-strip/FilmStrip";
import { AlbumShelf } from "@/widgets/album-shelf/AlbumShelf";
import { ButtonLink, Container, Kicker } from "@/shared/ui/kit";

export function HomePage() {
  return (
    <>
      <Hero />
      <section className="pt-16 sm:pt-24">
        <Container className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16 [&>*]:min-w-0">
          <div>
            <Kicker>Раздел 01 · база</Kicker>
            <p className="font-head mt-4 text-[clamp(26px,3.6vw,44px)] leading-[1.05]">
              Это не просто сайт с дискографией. Это база своих.
            </p>
            <p className="mt-6 max-w-lg text-[16px] leading-relaxed text-muted">
              Родные, тут решается, куда поедет тур, какая демка станет синглом и какой кадр попадёт на мерч. Слушаем премьеры вместе,
              пишем комментарии на секунде трека, копим Авторитет и получаем ранний доступ к билетам.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/listen">Комната прослушивания</ButtonLink>
              <ButtonLink href="/tour" variant="line">Выезды</ButtonLink>
            </div>
          </div>
          <CallCity compact />
        </Container>
      </section>
      <Movement />
      <QuoteBand quote="Всё ещё в пути, но стал честнее" by="OG Buda, 2025" />
      <FilmStrip />
      <AlbumShelf />
    </>
  );
}

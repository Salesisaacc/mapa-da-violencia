"use client";

import { useLayoutEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDown, ArrowRight, BarChart3, BookOpenText, FileSpreadsheet } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const destinations = [
  { title: "Brasil", copy: "Veja a série nacional de homicídios e feminicídios.", href: "#brasil", icon: BarChart3 },
  { title: "Maranhão", copy: "Consulte o recorte estadual em uma área própria.", href: "#serie", icon: BarChart3 },
  { title: "Dados por ano", copy: "Consulte e exporte a tabela usada no painel.", href: "#dados", icon: FileSpreadsheet },
  { title: "Fontes e critérios", copy: "Veja de onde vêm os dados e como interpretá-los.", href: "#metodologia", icon: BookOpenText },
];

export function CinematicIntro() {
  const root = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useLayoutEffect(() => {
    const node = root.current;
    if (!node) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const video = videoRef.current;
    void video?.play().catch(() => {});
    if (reduceMotion.matches) {
      return;
    }

    const ctx = gsap.context(() => {
      const hero = node.querySelector(".cinematic-hero");
      const headline = node.querySelectorAll(".hero-line");
      const indicator = node.querySelector(".scroll-indicator");

      gsap.from(headline, {
        yPercent: 115,
        rotateX: -14,
        opacity: 0,
        duration: 1.35,
        stagger: 0.2,
        ease: "power3.out",
        delay: 0.25,
      });
      gsap.to(indicator, {
        autoAlpha: 0,
        y: 16,
        duration: 0.65,
        ease: "power3.out",
        scrollTrigger: { trigger: hero, start: "top top", end: "+=180", scrub: 0.7 },
      });

    }, node);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} aria-label="Apresentação do observatório" className="cinematic-intro relative z-40">
      <section className="cinematic-hero relative isolate flex min-h-[100svh] items-center justify-center overflow-hidden bg-[#21171a] px-6 py-28 text-white sm:px-10 lg:px-16">
        <video
          className="hero-video absolute inset-0 -z-20 h-full w-full object-cover"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          ref={videoRef}
          poster="https://images.pexels.com/videos/4766262/pictures/preview-0.jpg"
          aria-hidden="true"
        >
          <source src="https://videos.pexels.com/video-files/4766262/4766262-uhd_4096_2160_24fps.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(28,10,14,.82)_0%,rgba(28,10,14,.45)_52%,rgba(28,10,14,.38)_100%),linear-gradient(0deg,rgba(28,10,14,.72),transparent_72%)]" />
        <div className="absolute left-6 top-7 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[.2em] text-white/75 sm:left-10 sm:top-9 lg:left-16">
          <span className="grid size-8 place-items-center rounded-full border border-white/25 bg-white/10 text-[#f0a24b]">M</span>
          MAPA DA VIOLÊNCIA <span className="text-white/35">/</span> OBSERVATÓRIO
        </div>
        <div className="hero-copy mx-auto max-w-5xl text-center">
          <p className="mb-7 inline-flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[.24em] text-[#f2ba82] sm:text-xs"><span className="h-px w-7 bg-[#f0a24b]/70" />Brasil e Maranhão · segurança pública em dados<span className="h-px w-7 bg-[#f0a24b]/70" /></p>
          <h1 className="hero-heading text-[clamp(3.4rem,10.2vw,9rem)] font-medium leading-[.88] tracking-[-.075em]">
            <span className="hero-line block">Mapa da</span>
            <span className="hero-line hero-line-accent block">Violência.</span>
          </h1>
          <div className="mt-8 flex flex-col items-center gap-7">
            <p className="mx-auto max-w-2xl text-sm leading-7 text-white/78 sm:text-base sm:leading-8">Um panorama nacional e um recorte dedicado ao Maranhão, com dados apresentados com contexto e respeito às pessoas por trás de cada registro.</p>
            <Link href="#painel" className="inline-flex min-h-12 w-fit items-center gap-3 rounded-full bg-[#f0a24b] px-6 py-3 text-sm font-semibold text-[#321b1d] shadow-[0_8px_32px_rgba(0,0,0,.2)] transition-colors hover:bg-[#f6b665]">
              Explorar os dados <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
        <a href="#explorar" className="scroll-indicator absolute bottom-7 left-1/2 flex -translate-x-1/2 items-center gap-3 text-[9px] uppercase tracking-[.2em] text-white/65 sm:bottom-9" aria-label="Role para continuar">
          Role para continuar <ArrowDown className="size-3.5" />
        </a>
      </section>

      <section id="explorar" className="explore-section bg-[#faf7f3] px-5 py-16 text-[#29211f] sm:px-8 sm:py-20 lg:px-10">
        <div className="mx-auto max-w-[1320px]">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="text-[11px] font-semibold uppercase tracking-[.2em] text-[#a24632]">Painel público · Brasil + Maranhão</p>
              <h2 className="mt-4 text-3xl font-semibold tracking-[-.045em] text-[#382326] sm:text-4xl">Explore os dados com contexto.</h2>
            </div>
            <p className="max-w-md text-sm leading-6 text-[#736b66]">Consulte a série histórica, veja os registros por ano e confira as fontes usadas neste painel.</p>
          </div>
          <div className="mt-10 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {destinations.map(({ title, copy, href, icon: Icon }) => (
              <Link key={title} href={href} className="explore-card group flex min-h-[146px] items-center gap-4 rounded-2xl border border-[#e8ddd5] bg-white p-5 shadow-[0_2px_12px_rgba(65,38,32,.035)] transition-colors hover:border-[#d79b7d] hover:bg-[#fffaf6] sm:p-6">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#f5e7df] text-[#8b332f]"><Icon className="size-5" /></span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-[#382326]">{title}</span>
                  <span className="mt-1 block text-xs leading-5 text-[#736b66]">{copy}</span>
                </span>
                <ArrowRight className="size-4 shrink-0 text-[#a47a6c] transition-transform group-hover:translate-x-1" />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </section>
  );
}

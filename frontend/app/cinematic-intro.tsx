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
      <section className="cinematic-hero relative isolate flex min-h-[100svh] items-end overflow-hidden bg-[#111713] px-6 pb-20 pt-32 text-white sm:px-10 sm:pb-24 lg:px-16">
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
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(9,16,12,.88)_0%,rgba(9,16,12,.56)_55%,rgba(9,16,12,.2)_100%),linear-gradient(0deg,rgba(9,16,12,.72),transparent_68%)]" />
        <div className="absolute left-6 top-8 flex items-center gap-3 text-xs font-semibold uppercase tracking-[.22em] text-white/75 sm:left-10 lg:left-16">
          <span className="size-2 rounded-full bg-[#d7a16e]" /> MAPA DA VIOLÊNCIA <span className="text-white/35">/</span> OBSERVATÓRIO
        </div>
        <div className="hero-copy mx-auto max-w-5xl text-center">
          <p className="mb-6 text-[11px] font-semibold uppercase tracking-[.24em] text-[#e2bb92] sm:text-xs">Brasil e Maranhão · segurança pública em dados</p>
          <h1 className="hero-heading text-[clamp(3.4rem,10.2vw,9rem)] font-medium leading-[.88] tracking-[-.075em]">
            <span className="hero-line block">Mapa da</span>
            <span className="hero-line block text-white/65">Violência.</span>
          </h1>
          <div className="mt-8 flex flex-col items-center gap-7">
            <p className="mx-auto max-w-2xl text-sm leading-6 text-white/70 sm:text-base sm:leading-7">Um panorama nacional e um recorte dedicado ao Maranhão, com dados de homicídios e feminicídios apresentados com contexto e respeito às pessoas por trás de cada registro.</p>
            <Link href="#painel" className="inline-flex w-fit items-center gap-3 rounded-full border border-white/35 px-5 py-3 text-sm text-white transition-colors hover:border-white hover:bg-white/10">
              Explorar dados <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
        <a href="#explorar" className="scroll-indicator absolute bottom-8 right-8 flex items-center gap-3 text-[10px] uppercase tracking-[.2em] text-white/65 sm:bottom-10 sm:right-12" aria-label="Role para continuar">
          Role para continuar <ArrowDown className="size-4" />
        </a>
      </section>

      <section id="explorar" className="explore-section bg-[#f7f7f4] px-5 py-16 text-[#1b2722] sm:px-8 sm:py-20 lg:px-10">
        <div className="mx-auto max-w-[1320px]">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="text-[11px] font-semibold uppercase tracking-[.2em] text-[#8a6547]">Painel público · Brasil + Maranhão</p>
              <h2 className="mt-4 text-3xl font-semibold tracking-[-.045em] text-[#1b3028] sm:text-4xl">Explore os dados com contexto.</h2>
            </div>
            <p className="max-w-md text-sm leading-6 text-[#707973]">Consulte a série histórica, veja os registros por ano e confira as fontes usadas neste painel.</p>
          </div>
          <div className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {destinations.map(({ title, copy, href, icon: Icon }) => (
              <Link key={title} href={href} className="explore-card group flex min-h-[132px] items-center gap-4 rounded-2xl border border-[#e3e6e1] bg-white p-5 transition-colors hover:border-[#b9c9bf] hover:bg-[#fbfcfa] sm:p-6">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#e8efeb] text-[#285d48]"><Icon className="size-5" /></span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-[#1b3028]">{title}</span>
                  <span className="mt-1 block text-xs leading-5 text-[#707973]">{copy}</span>
                </span>
                <ArrowRight className="size-4 shrink-0 text-[#84958a] transition-transform group-hover:translate-x-1" />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </section>
  );
}

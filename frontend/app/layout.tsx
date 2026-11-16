import type { Metadata } from "next";
import "./globals.css";
import { SmoothScroll } from "./smooth-scroll";

export const metadata: Metadata = {
  title: "Mapa da Violência: Homicídios e Feminicídios no Brasil e Maranhão",
  description:
    "Consulte dados, gráficos e taxas de homicídios e feminicídios no Brasil e no Maranhão. Compare os estados com fontes do FBSP e população do IBGE.",
  applicationName: "Mapa da Violência",
  robots: { index: true, follow: true },
  keywords: [
    "Mapa da Violência",
    "homicídios no Brasil",
    "homicídios no Maranhão",
    "feminicídios no Brasil",
    "feminicídios no Maranhão",
    "taxa de homicídios por estado",
    "dados de segurança pública",
    "FBSP",
    "IBGE",
  ],
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "Mapa da Violência",
    title: "Mapa da Violência: Brasil e Maranhão",
    description:
      "Painel de dados e gráficos de homicídios e feminicídios, com comparação entre estados e fontes públicas.",
  },
  twitter: {
    card: "summary",
    title: "Mapa da Violência: Brasil e Maranhão",
    description:
      "Dados e taxas de homicídios e feminicídios com fontes públicas do FBSP e IBGE.",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <SmoothScroll>{children}</SmoothScroll>
      </body>
    </html>
  );
}

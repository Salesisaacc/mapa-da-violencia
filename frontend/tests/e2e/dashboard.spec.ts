import { expect, test } from "@playwright/test";

const maData = {
  estado: "Maranhão",
  uf: "MA",
  unidade: "ocorrências/vítimas registradas",
  periodo: { inicio: 2023, fim: 2025 },
  dados: [
    { ano: 2023, uf: "MA", estado: "Maranhão", homicidios: 1767, feminicidios: 47, fonte: "FBSP, Anuário 2024", fonte_url: "https://example.org/2024", grupo_comparacao: "FBSP-2024" },
    { ano: 2024, uf: "MA", estado: "Maranhão", homicidios: 1913, feminicidios: 69, fonte: "SSP-MA, balanço 2025", fonte_url: "https://example.org/ma-2025", grupo_comparacao: "SSP-MA-2025" },
    { ano: 2025, uf: "MA", estado: "Maranhão", homicidios: 1814, feminicidios: 50, fonte: "SSP-MA, atualização 2026", fonte_url: "https://example.org/ma-2026", grupo_comparacao: "SSP-MA-2025" },
  ],
};

const brData = {
  estado: "Brasil",
  uf: "BR",
  unidade: "vítimas registradas",
  periodo: { inicio: 2023, fim: 2025 },
  dados: [
    { ano: 2023, uf: "BR", estado: "Brasil", homicidios: 37137, feminicidios: 1475, fonte: "FBSP, Anuário 2025", fonte_url: "https://example.org/fbsp-2025", grupo_comparacao: "FBSP-2025" },
    { ano: 2024, uf: "BR", estado: "Brasil", homicidios: 36440, feminicidios: 1504, fonte: "FBSP, Anuário 2026", fonte_url: "https://example.org/fbsp-2026", grupo_comparacao: "FBSP-2026" },
    { ano: 2025, uf: "BR", estado: "Brasil", homicidios: 32914, feminicidios: 1571, fonte: "FBSP, Anuário 2026", fonte_url: "https://example.org/fbsp-2026", grupo_comparacao: "FBSP-2026" },
  ],
};

test.beforeEach(async ({ page }) => {
  await page.route("**/api/series", (route) => route.fulfill({ json: maData }));
  await page.route("**/api/brasil/series", (route) => route.fulfill({ json: brData }));
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Série histórica do Maranhão" })).toBeVisible();
});

test("the comparison filter preserves 2023 as context and changes chart periods", async ({ page }) => {
  const comparisonButtons = page.getByRole("button", { name: "Comparar 2024–2025" });
  await comparisonButtons.last().click();
  await expect(comparisonButtons.last()).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#serie svg").getByText("2023", { exact: true })).toHaveCount(0);
  await expect(page.locator("#brasil svg").getByText("2023", { exact: true })).toHaveCount(0);
  await expect(page.locator("#dados")).toContainText("2023");
});

test("the annual table switches between Brazil and Maranhão and exports the selected area", async ({ page }) => {
  const dataSection = page.locator("#dados");
  await dataSection.getByRole("button", { name: "Brasil" }).click();
  await expect(dataSection).toContainText("FBSP, Anuário 2025");
  const downloadPromise = page.waitForEvent("download");
  await dataSection.getByRole("button", { name: "Exportar CSV" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("violencia-brasil.csv");
  await dataSection.getByRole("button", { name: "Maranhão" }).click();
  await expect(dataSection).toContainText("SSP-MA, atualização 2026");
});

test("mobile navigation and data cards remain available", async ({ page, isMobile }) => {
  if (!isMobile) test.skip();
  await expect(page.getByRole("navigation", { name: "Navegação da página" })).toBeVisible();
  await page.getByRole("link", { name: "Dados por ano" }).first().click();
  await expect(page.locator("#dados")).toBeVisible();
  await expect(page.getByRole("table")).toBeHidden();
  await expect(page.locator("#dados article").first()).toBeVisible();
});

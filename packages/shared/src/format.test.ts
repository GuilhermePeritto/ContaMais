import { describe, expect, it } from "vitest";
import {
  formatCents,
  parseToCents,
  pctChange,
  previousMonth,
} from "./format";

describe("parseToCents", () => {
  it("converte formato brasileiro (1.234,56) em centavos", () => {
    expect(parseToCents("1.234,56")).toBe(123456);
  });
  it("converte formato simples (1234.56)", () => {
    expect(parseToCents("1234.56")).toBe(123456);
  });
  it("ignora prefixo R$ e espaços", () => {
    expect(parseToCents("R$ 50,00")).toBe(5000);
  });
  it("retorna 0 para entrada inválida ou vazia", () => {
    expect(parseToCents("")).toBe(0);
    expect(parseToCents("abc")).toBe(0);
  });
});

describe("formatCents", () => {
  it("formata centavos como moeda BRL", () => {
    // usa NBSP entre símbolo e valor (Intl pt-BR)
    expect(formatCents(123456).replace(/ /g, " ")).toBe("R$ 1.234,56");
  });
});

describe("pctChange", () => {
  it("calcula variação percentual", () => {
    expect(pctChange(150, 100)).toBe(50);
    expect(pctChange(50, 100)).toBe(-50);
  });
  it("retorna null quando a base é zero", () => {
    expect(pctChange(100, 0)).toBe(null);
  });
});

describe("previousMonth", () => {
  it("retorna o mês anterior", () => {
    expect(previousMonth("2026-06")).toBe("2026-05");
  });
  it("vira o ano corretamente", () => {
    expect(previousMonth("2026-01")).toBe("2025-12");
  });
});

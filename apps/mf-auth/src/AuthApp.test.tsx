import { ApiError } from "@contamais/shared";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import AuthApp from "./AuthApp";

function setup(overrides: Partial<Parameters<typeof AuthApp>[0]> = {}) {
  const onLogin = vi.fn().mockResolvedValue(undefined);
  const onRegister = vi.fn().mockResolvedValue(undefined);
  const { container } = render(
    <AuthApp onLogin={onLogin} onRegister={onRegister} {...overrides} />,
  );
  const user = userEvent.setup();

  // A aba (SegmentedControl) e o botão de submit compartilham textos;
  // diferenciamos pela classe da aba e pelo type="submit".
  const tab = (re: RegExp) =>
    Array.from(
      container.querySelectorAll<HTMLButtonElement>(".cm-segmented__item"),
    ).find((b) => re.test(b.textContent ?? ""))!;
  const submitBtn = () =>
    container.querySelector<HTMLButtonElement>('button[type="submit"]')!;

  return { onLogin, onRegister, user, tab, submitBtn };
}

describe("AuthApp", () => {
  it("inicia no modo login e autentica com as credenciais digitadas", async () => {
    const { onLogin, user, submitBtn } = setup();

    await user.type(screen.getByPlaceholderText("voce@email.com"), "ana@x.com");
    await user.type(screen.getByPlaceholderText("••••••"), "123456");
    await user.click(submitBtn());

    await waitFor(() =>
      expect(onLogin).toHaveBeenCalledWith("ana@x.com", "123456"),
    );
  });

  it("mostra mensagem de erro quando o login falha", async () => {
    const onLogin = vi
      .fn()
      .mockRejectedValue(new ApiError(401, "Credenciais inválidas"));
    const { user, submitBtn } = setup({ onLogin });

    await user.type(screen.getByPlaceholderText("voce@email.com"), "ana@x.com");
    await user.type(screen.getByPlaceholderText("••••••"), "errada");
    await user.click(submitBtn());

    expect(
      await screen.findByText("Credenciais inválidas"),
    ).toBeInTheDocument();
  });

  it("alterna para criar conta e registra o usuário", async () => {
    const { onRegister, user, tab, submitBtn } = setup();

    await user.click(tab(/criar conta/i));
    await user.type(screen.getByPlaceholderText("Ex.: Ana"), "Bê");
    await user.type(screen.getByPlaceholderText("voce@email.com"), "be@x.com");
    await user.type(
      screen.getByPlaceholderText("mínimo 6 caracteres"),
      "segredo",
    );
    await user.click(submitBtn());

    await waitFor(() =>
      expect(onRegister).toHaveBeenCalledWith(
        expect.objectContaining({
          name: "Bê",
          email: "be@x.com",
          password: "segredo",
        }),
      ),
    );
  });

  it("bloqueia cadastro com senha curta sem chamar a API", async () => {
    const { onRegister, user, tab, submitBtn } = setup();

    await user.click(tab(/criar conta/i));
    await user.type(screen.getByPlaceholderText("Ex.: Ana"), "Bê");
    await user.type(screen.getByPlaceholderText("voce@email.com"), "be@x.com");
    await user.type(screen.getByPlaceholderText("mínimo 6 caracteres"), "123");
    await user.click(submitBtn());

    expect(
      await screen.findByText(/ao menos 6 caracteres/i),
    ).toBeInTheDocument();
    expect(onRegister).not.toHaveBeenCalled();
  });
});

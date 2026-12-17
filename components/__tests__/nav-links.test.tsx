import { render, screen } from "@testing-library/react";
import { usePathname } from "next/navigation";
import { NavLinks } from "../nav-links";

jest.mock("next/navigation", () => ({
  usePathname: jest.fn(),
}));

const mockUsePathname = usePathname as jest.Mock;

describe("NavLinks", () => {
  afterEach(() => {
    jest.resetAllMocks();
  });

  it("pinta los tres enlaces del menú", () => {
    mockUsePathname.mockReturnValue("/");
    render(<NavLinks />);
    expect(screen.getByRole("link", { name: "Inicio" })).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: "Reservas" })).toHaveAttribute("href", "/reservations");
    expect(screen.getByRole("link", { name: "Contacto" })).toHaveAttribute("href", "/contact");
  });

  it("marca Inicio como activo solo en /", () => {
    mockUsePathname.mockReturnValue("/");
    render(<NavLinks />);
    expect(screen.getByRole("link", { name: "Inicio" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Reservas" })).not.toHaveAttribute("aria-current");
  });

  it("marca Reservas también en el detalle de una reserva", () => {
    mockUsePathname.mockReturnValue("/reservations/abc123");
    render(<NavLinks />);
    expect(screen.getByRole("link", { name: "Reservas" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Inicio" })).not.toHaveAttribute("aria-current");
  });
});
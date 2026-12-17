import { render, screen } from "@testing-library/react";
import { HeroSection } from "../hero-section";

// mediaUrl vive en la DAL (server-only); aquí solo nos importa que el componente la use
jest.mock("@/lib/dal/client", () => ({
  mediaUrl: (url: string) => `https://strapi.test${url}`,
}));

const data = {
  heading: "Bienvenido",
  subHeading: "Reserva tu mesa",
  image: { url: "/uploads/fondo.jpg", alternativeText: null },
  link: { href: "/reservations", label: "Reservar" },
};

describe("HeroSection", () => {
  it("pinta el título, el subtítulo y el botón", () => {
    render(<HeroSection data={data} />);
    expect(screen.getByRole("heading", { name: "Bienvenido" })).toBeInTheDocument();
    expect(screen.getByText("Reserva tu mesa")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Reservar" })).toHaveAttribute("href", "/reservations");
  });

  it("usa la URL completa de la imagen y el título como alt si no hay texto alternativo", () => {
    render(<HeroSection data={data} />);
    expect(screen.getByRole("img", { name: "Bienvenido" })).toHaveAttribute(
      "src",
      "https://strapi.test/uploads/fondo.jpg",
    );
  });

  it("no pinta nada si no hay datos", () => {
    const { container } = render(<HeroSection data={null as never} />);
    expect(container).toBeEmptyDOMElement();
  });
});

import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import WalletCard from "../components/WalletCard.jsx";

describe("WalletCard", () => {
  test("renders wallet balance and coins label", () => {
    render(<WalletCard balance={120} loading={false} />);

    expect(screen.getByText("Wallet Balance")).toBeInTheDocument();
    expect(screen.getByText("120")).toBeInTheDocument();
    expect(screen.getByText("Coins")).toBeInTheDocument();
  });

  test("defaults balance to 0 when undefined", () => {
    render(<WalletCard loading={false} />);
    expect(screen.getByText("0")).toBeInTheDocument();
  });
});

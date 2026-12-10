import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import TransactionTable from "../components/TransactionTable.jsx";

describe("TransactionTable", () => {
  test("shows empty message when there are no transactions", () => {
    render(<TransactionTable transactions={[]} loading={false} />);
    expect(screen.getByText(/No transactions yet/i)).toBeInTheDocument();
  });

  test("renders transaction rows with credit badge and balance after", () => {
    const txs = [
      {
        id: 12,
        type: "CREDIT",
        reason: "DAILY_LOGIN_REWARD",
        amount: 10,
        balanceAfter: 30,
        createdAt: "2026-12-10T12:00:00.000Z"
      }
    ];

    render(<TransactionTable transactions={txs} loading={false} />);

    expect(screen.getByText("#12")).toBeInTheDocument();
    expect(screen.getByText("CREDIT")).toBeInTheDocument();
    expect(screen.getByText("DAILY_LOGIN_REWARD")).toBeInTheDocument();
    expect(screen.getByText("+10")).toBeInTheDocument();
    expect(screen.getByText("30")).toBeInTheDocument();
  });
});

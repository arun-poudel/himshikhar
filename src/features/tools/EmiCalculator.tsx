import { useMemo, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatLakhCrore, formatRs } from "@/features/calculator/data";

export interface EmiResult {
  emi: number;
  totalInterest: number;
  totalPayment: number;
  schedule: Array<{
    year: number;
    principalPaid: number;
    interestPaid: number;
    balance: number;
  }>;
}

export function calculateEmi(
  principal: number,
  annualRatePct: number,
  months: number,
): EmiResult {
  const p = Math.max(0, principal);
  const n = Math.max(1, Math.round(months));
  const r = Math.max(0, annualRatePct) / 12 / 100;

  if (r === 0) {
    const emi = p / n;
    return {
      emi,
      totalInterest: 0,
      totalPayment: p,
      schedule: [],
    };
  }

  const factor = (1 + r) ** n;
  const emi = (p * r * factor) / (factor - 1);
  const totalPayment = emi * n;
  const totalInterest = totalPayment - p;

  const schedule: EmiResult["schedule"] = [];
  let balance = p;
  let yearPrincipal = 0;
  let yearInterest = 0;

  for (let m = 1; m <= n; m += 1) {
    const interest = balance * r;
    const principalPart = Math.min(balance, emi - interest);
    balance = Math.max(0, balance - principalPart);
    yearPrincipal += principalPart;
    yearInterest += interest;

    if (m % 12 === 0 || m === n) {
      schedule.push({
        year: Math.ceil(m / 12),
        principalPaid: Math.round(yearPrincipal),
        interestPaid: Math.round(yearInterest),
        balance: Math.round(balance),
      });
      yearPrincipal = 0;
      yearInterest = 0;
    }
  }

  return { emi, totalInterest, totalPayment, schedule };
}

export function EmiCalculator() {
  const [principal, setPrincipal] = useState(5_000_000);
  const [rate, setRate] = useState(10.5);
  const [years, setYears] = useState(15);

  const result = useMemo(
    () => calculateEmi(principal, rate, years * 12),
    [principal, rate, years],
  );

  const principalPct =
    result.totalPayment > 0 ? (principal / result.totalPayment) * 100 : 100;

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Home Loan EMI Calculator</CardTitle>
            <CardDescription>
              Calculate monthly EMI, total interest, and yearly schedule in NPR.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <label className="flex flex-col gap-1.5 text-xs font-semibold">
              <span>Loan Amount ({formatLakhCrore(principal)})</span>
              <input
                type="number"
                min={50000}
                step={100000}
                value={principal}
                onChange={(e) => setPrincipal(Number(e.target.value) || 0)}
                className="rounded-xl border border-[#0e0f0c] bg-card px-3.5 py-2.5 text-sm font-medium"
              />
            </label>

            <label className="flex flex-col gap-1.5 text-xs font-semibold">
              <span>Interest Rate (% p.a.)</span>
              <input
                type="number"
                min={1}
                max={30}
                step={0.1}
                value={rate}
                onChange={(e) => setRate(Number(e.target.value) || 0)}
                className="rounded-xl border border-[#0e0f0c] bg-card px-3.5 py-2.5 text-sm font-medium"
              />
            </label>

            <label className="flex flex-col gap-1.5 text-xs font-semibold">
              <span>Tenure (Years: {years} yrs / {years * 12} months)</span>
              <input
                type="number"
                min={1}
                max={40}
                value={years}
                onChange={(e) => setYears(Math.max(1, Number(e.target.value) || 1))}
                className="rounded-xl border border-[#0e0f0c] bg-card px-3.5 py-2.5 text-sm font-medium"
              />
            </label>
          </CardContent>
        </Card>

        <Card className="bg-[#0e0f0c] text-white lg:col-span-7">
          <CardHeader>
            <CardDescription className="text-white/70">Monthly EMI</CardDescription>
            <CardTitle className="font-heading text-3xl font-black text-[#9fe870] sm:text-4xl">
              {formatRs(result.emi)} / mo
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
            <div className="h-4 w-full overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full bg-[#9fe870]"
                style={{ width: `${Math.min(100, Math.max(0, principalPct))}%` }}
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-2xl bg-white/10 p-3.5">
                <div className="text-xs text-white/70">Principal</div>
                <div className="font-heading text-base font-bold">{formatRs(principal)}</div>
              </div>
              <div className="rounded-2xl bg-white/10 p-3.5">
                <div className="text-xs text-white/70">Total Interest</div>
                <div className="font-heading text-base font-bold text-[#ffd11a]">
                  {formatRs(result.totalInterest)}
                </div>
              </div>
              <div className="rounded-2xl bg-white/10 p-3.5">
                <div className="text-xs text-white/70">Total Payment</div>
                <div className="font-heading text-base font-bold">{formatRs(result.totalPayment)}</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {result.schedule.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Yearly Amortization Schedule</CardTitle>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b text-xs uppercase text-muted-foreground">
                  <th className="py-2 pr-3">Year</th>
                  <th className="py-2 pr-3 text-right">Principal Paid</th>
                  <th className="py-2 pr-3 text-right">Interest Paid</th>
                  <th className="py-2 text-right">Remaining Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {result.schedule.map((row) => (
                  <tr key={row.year}>
                    <td className="py-2 pr-3 font-semibold">Year {row.year}</td>
                    <td className="py-2 pr-3 text-right">{formatRs(row.principalPaid)}</td>
                    <td className="py-2 pr-3 text-right">{formatRs(row.interestPaid)}</td>
                    <td className="py-2 text-right font-semibold">{formatRs(row.balance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

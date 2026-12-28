import { format } from "date-fns";
export const today = () => format(new Date(), "yyyy-MM-dd");
export const day = (d: Date) => d.toISOString().slice(0, 10);
export function month() {
  const start = new Date(today().slice(0, 7) + "-01"),
    end = new Date(start);
  end.setUTCMonth(end.getUTCMonth() + 1);
  return { gte: start, lt: end };
}

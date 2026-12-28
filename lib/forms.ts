import { z } from "zod";
export const text = z.string().trim().min(1);
export const number = z.preprocess(
  (v) => (v === "" || v === null ? undefined : v),
  z.coerce.number().finite().min(0),
);
export const positive = number.refine((n) => n > 0);
export const date = text.pipe(z.coerce.date());
export const percent = number.refine((n) => n <= 100);

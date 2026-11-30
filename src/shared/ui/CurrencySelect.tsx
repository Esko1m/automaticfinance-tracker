import * as SelectPrimitive from '@radix-ui/react-select';
import { Check, ChevronDown } from 'lucide-react';
import { CURRENCIES, CURRENCY_CODES } from '../../domain/value-objects/currency';
import type { CurrencyCode } from '../../domain/value-objects/money';

export function CurrencySelect({
  value,
  onValueChange,
}: {
  value: CurrencyCode;
  onValueChange: (currency: CurrencyCode) => void;
}) {
  return (
    <SelectPrimitive.Root value={value} onValueChange={(next) => onValueChange(next as CurrencyCode)}>
      <SelectPrimitive.Trigger
        aria-label="Select currency"
        className="inline-flex h-7 items-center gap-1.5 rounded-pill border border-border bg-card px-2 text-[11px] font-medium text-ink"
      >
        <span className="grid size-4 place-items-center rounded-full bg-inset text-[10px]">
          {CURRENCIES[value].flag}
        </span>
        <SelectPrimitive.Value />
        <ChevronDown size={12} className="text-ink-3" aria-hidden="true" />
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          position="popper"
          sideOffset={4}
          className="z-50 min-w-40 rounded-inner border border-border-soft bg-card p-1 shadow-lg"
        >
          <SelectPrimitive.Viewport>
            {CURRENCY_CODES.map((code) => (
              <SelectPrimitive.Item
                key={code}
                value={code}
                className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-[12px] outline-none data-[highlighted]:bg-inset"
              >
                <span className="grid size-4 place-items-center rounded-full bg-inset text-[10px]">
                  {CURRENCIES[code].flag}
                </span>
                <SelectPrimitive.ItemText>{code}</SelectPrimitive.ItemText>
                <SelectPrimitive.ItemIndicator className="ml-auto">
                  <Check size={12} />
                </SelectPrimitive.ItemIndicator>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}

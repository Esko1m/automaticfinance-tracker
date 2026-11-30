import { useState } from 'react';
import { CreditCard, Search, Wallet } from 'lucide-react';
import type { CurrencyCode } from '../../domain/value-objects/money';
import { Button } from '../../shared/ui/Button';
import { Card } from '../../shared/ui/Card';
import { Checkbox } from '../../shared/ui/Checkbox';
import { CurrencySelect } from '../../shared/ui/CurrencySelect';
import { DeltaBadge } from '../../shared/ui/DeltaBadge';
import { IconButton } from '../../shared/ui/IconButton';
import { IconCircle } from '../../shared/ui/IconCircle';
import { MerchantIcon } from '../../shared/ui/MerchantIcon';
import { PillInput } from '../../shared/ui/PillInput';
import { ProgressBar } from '../../shared/ui/ProgressBar';
import { StatusDot } from '../../shared/ui/StatusDot';

export default function StyleguidePage() {
  const [checked, setChecked] = useState(true);
  const [currency, setCurrency] = useState<CurrencyCode>('USD');

  return (
    <div className="mx-auto flex max-w-[1200px] flex-col gap-4 px-6 py-6 md:px-8">
      <div>
        <h1 className="text-[18px] font-medium text-ink">Styleguide</h1>
        <p className="text-[11px] text-ink-3">Shared primitives and design tokens.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card aria-label="Buttons and inputs">
          <h2 className="mb-3 text-[13px] font-medium text-ink">Buttons & inputs</h2>
          <div className="flex flex-wrap items-center gap-2">
            <Button>Dark</Button>
            <Button variant="soft">Soft</Button>
            <Button variant="outline">Outline</Button>
            <IconButton label="Cards">
              <CreditCard size={16} />
            </IconButton>
            <Checkbox checked={checked} onCheckedChange={(value) => setChecked(value === true)} aria-label="Demo checkbox" />
            <CurrencySelect value={currency} onValueChange={setCurrency} />
          </div>
          <div className="mt-4 max-w-56">
            <PillInput aria-label="Demo search" placeholder="Search" icon={<Search size={14} />} />
          </div>
        </Card>

        <Card aria-label="Indicators">
          <h2 className="mb-3 text-[13px] font-medium text-ink">Indicators</h2>
          <div className="flex flex-wrap items-center gap-3">
            <DeltaBadge value={7} />
            <DeltaBadge value={-5} />
            <DeltaBadge value={4} tone="onBrand" />
            <StatusDot status="completed" />
            <StatusDot status="pending" />
            <StatusDot status="in_progress" />
          </div>
          <div className="mt-4 flex flex-col gap-2">
            <ProgressBar value={0.25} />
            <ProgressBar value={0.85} />
            <ProgressBar value={1.1} />
          </div>
          <div className="mt-4 flex items-center gap-2">
            <IconCircle>
              <Wallet size={12} />
            </IconCircle>
            <MerchantIcon name="grocery" />
            <MerchantIcon name="flight" />
          </div>
        </Card>
      </div>
    </div>
  );
}

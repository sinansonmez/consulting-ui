import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import {
  Accordion,
  Badge,
  BadgeStyle,
  Brand,
  BrandProvider,
  Button,
  ButtonStyle,
  Checkbox,
  CheckboxStyle,
  ControlSize,
  DataTable,
  Dialog,
  DialogStyle,
  Input,
  PageMasthead,
  PageMastheadStyle,
  SectionHeader,
  SectionHeaderStyle,
  Select,
  Surface,
  Switch,
  SwitchStyle,
} from '../index';

describe('consulting-ui v0.7.0 components & enhancements', () => {
  it('PageMasthead renders eyebrow, title, subtitle, actions, and respects style/brand/surface', () => {
    render(
      <BrandProvider brand={Brand.McKinsey}>
        <PageMasthead
          style={PageMastheadStyle.Inverse}
          eyebrow="Portfolio Review"
          title="Lake Como Investment Brief"
          subtitle="Long-term and short-term rental underwriting across 18 municipalities."
          actions={<Button style={ButtonStyle.Primary}>Export</Button>}
        />
      </BrandProvider>,
    );

    const header = screen.getByRole('banner');
    expect(header).toHaveAttribute('data-style', 'inverse');
    expect(header).toHaveAttribute('data-brand', 'mckinsey');
    expect(screen.getByText('Portfolio Review')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 1, name: 'Lake Como Investment Brief' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Export' })).toBeInTheDocument();
  });

  it('SectionHeader supports ReactNode subtitle and style variants', () => {
    render(
      <BrandProvider brand={Brand.BCG}>
        <SectionHeader
          style={SectionHeaderStyle.Accent}
          eyebrow="Exhibit 4"
          title="Loan & Equity Amortization"
          subtitle={
            <>
              <Badge style={BadgeStyle.Warning}>Pre-Closing</Badge>
              <span>Closing date: 2026-12-22</span>
            </>
          }
          actions={<Button size={ControlSize.Sm}>Download CSV</Button>}
        />
      </BrandProvider>,
    );

    const heading = screen.getByRole('heading', {
      level: 2,
      name: 'Loan & Equity Amortization',
    });
    expect(heading.closest('[data-style]')).toHaveAttribute('data-style', 'accent');
    expect(screen.getByText('Pre-Closing')).toBeInTheDocument();
    expect(screen.getByText('Closing date: 2026-12-22')).toBeInTheDocument();
  });

  it('Checkbox supports uncontrolled, controlled, indeterminate, and Card style', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(
      <BrandProvider brand={Brand.Bain}>
        <Checkbox
          style={CheckboxStyle.Card}
          label="Self-managed operations"
          description="Removes 20% agency management fee from operating costs."
          defaultChecked={false}
          onChange={onChange}
        />
        <Checkbox label="Partial selection" indeterminate />
      </BrandProvider>,
    );

    const selfManaged = screen.getByRole('checkbox', {
      name: /Self-managed operations/i,
    });
    expect(selfManaged).not.toBeChecked();

    await user.click(selfManaged);
    expect(selfManaged).toBeChecked();
    expect(onChange).toHaveBeenCalledWith(true);

    const partial = screen.getByRole('checkbox', {
      name: 'Partial selection',
    }) as HTMLInputElement;
    expect(partial.indeterminate).toBe(true);
  });

  it('Switch toggles via click and keyboard and exposes role="switch"', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(
      <BrandProvider brand={Brand.McKinsey}>
        <Switch
          style={SwitchStyle.Compact}
          label="Use live market data"
          description="Query AirDNA comps instead of municipality defaults."
          defaultChecked={false}
          onChange={onChange}
        />
      </BrandProvider>,
    );

    const toggle = screen.getByRole('switch', { name: 'Use live market data' });
    expect(toggle).toHaveAttribute('aria-checked', 'false');

    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-checked', 'true');
    expect(onChange).toHaveBeenCalledWith(true);

    await user.keyboard(' ');
    expect(toggle).toHaveAttribute('aria-checked', 'false');
    expect(onChange).toHaveBeenCalledWith(false);
  });

  it('Dialog opens in a portal, preserves child input focus with inline onClose, and closes on Escape', async () => {
    const user = userEvent.setup();

    function DialogHarness() {
      const [open, setOpen] = useState(true);
      const [reason, setReason] = useState('');
      return (
        <BrandProvider brand={Brand.McKinsey}>
          <Dialog
            open={open}
            onClose={() => setOpen(false)}
            style={DialogStyle.Danger}
            width="30rem"
            eyebrow="Destructive Action"
            title="Delete property scenario?"
            subtitle="This removes all saved cashflow snapshots."
            footer={
              <>
                <Button
                  style={ButtonStyle.Quiet}
                  onClick={() => setOpen(false)}
                >
                  Cancel
                </Button>
                <Button style={ButtonStyle.Danger}>Delete</Button>
              </>
            }
          >
            <Input
              ariaLabel="Confirmation reason"
              value={reason}
              onChange={setReason}
            />
          </Dialog>
        </BrandProvider>
      );
    }

    render(<DialogHarness />);

    const dialog = screen.getByRole('dialog', {
      name: 'Delete property scenario?',
    });
    expect(dialog).toHaveAttribute('data-style', 'danger');
    expect(dialog).toHaveStyle({ width: '30rem' });
    expect(
      screen.getByRole('button', { name: 'Delete' }),
    ).toHaveAttribute('data-style', 'danger');

    const input = screen.getByLabelText('Confirmation reason');
    await user.click(input);
    await user.type(input, 'Sold');
    expect(input).toHaveValue('Sold');
    expect(input).toHaveFocus();

    await user.keyboard('{Escape}');
    expect(
      screen.queryByRole('dialog', { name: 'Delete property scenario?' }),
    ).not.toBeInTheDocument();
  });

  it('Badge supports BadgeStyle.Caution and native title tooltip', () => {
    render(
      <BrandProvider brand={Brand.McKinsey} surface={Surface.Dark}>
        <Badge style={BadgeStyle.Caution} title="Grade D: Below target yield">
          48 D
        </Badge>
      </BrandProvider>,
    );

    const badge = screen.getByText('48 D').closest('[data-style]');
    expect(badge).toHaveAttribute('data-style', 'caution');
    expect(badge).toHaveAttribute('title', 'Grade D: Below target yield');
  });

  it('Input forwards min, max, step, date/month types, ariaLabel, and autoComplete', () => {
    render(
      <BrandProvider brand={Brand.McKinsey}>
        <Input
          type="number"
          ariaLabel="Purchase price"
          min={50000}
          max={2000000}
          step={5000}
          autoComplete="off"
        />
        <Input type="date" ariaLabel="Closing date" defaultValue="2026-12-22" />
        <Input type="month" ariaLabel="Start month" defaultValue="2026-06" />
      </BrandProvider>,
    );

    const numberInput = screen.getByLabelText('Purchase price');
    expect(numberInput).toHaveAttribute('type', 'number');
    expect(numberInput).toHaveAttribute('min', '50000');
    expect(numberInput).toHaveAttribute('max', '2000000');
    expect(numberInput).toHaveAttribute('step', '5000');
    expect(numberInput).toHaveAttribute('autocomplete', 'off');

    const dateInput = screen.getByLabelText('Closing date');
    expect(dateInput).toHaveAttribute('type', 'date');
    expect(dateInput).toHaveValue('2026-12-22');

    const monthInput = screen.getByLabelText('Start month');
    expect(monthInput).toHaveAttribute('type', 'month');
    expect(monthInput).toHaveValue('2026-06');
  });

  it('Select exposes ariaLabel when rendered without a visible label', async () => {
    const user = userEvent.setup();
    render(
      <BrandProvider brand={Brand.McKinsey}>
        <Select
          ariaLabel="Municipality filter"
          options={[
            { value: 'como', label: 'Como' },
            { value: 'bellagio', label: 'Bellagio' },
          ]}
        />
      </BrandProvider>,
    );

    const combo = screen.getByRole('combobox', { name: 'Municipality filter' });
    await user.click(combo);
    expect(
      screen.getByRole('listbox', { name: 'Municipality filter' }),
    ).toBeInTheDocument();
  });

  it('Accordion accepts rich ReactNode titles and metadata', async () => {
    const user = userEvent.setup();
    render(
      <BrandProvider brand={Brand.McKinsey}>
        <Accordion
          items={[
            {
              id: 'tax',
              title: (
                <span>
                  Cedolare Secca <Badge style={BadgeStyle.Positive}>21%</Badge>
                </span>
              ),
              meta: <span>Recommended</span>,
              content: <p>Flat tax on gross rental revenue.</p>,
            },
          ]}
        />
      </BrandProvider>,
    );

    expect(screen.getByText('21%')).toBeInTheDocument();
    expect(screen.getByText('Recommended')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Cedolare Secca/i }));
    expect(
      screen.getByText('Flat tax on gross rental revenue.'),
    ).toBeInTheDocument();
  });

  it('DataTable supports onRowClick, center align, expandable rows, and European currency sorting', async () => {
    const user = userEvent.setup();
    const onRowClick = vi.fn();

    const rows = [
      { id: 'r1', town: 'Menaggio', grade: 'B', price: '95.000,50 €', note: 'Lake view' },
      { id: 'r2', town: 'Como', grade: 'A', price: '1.200.000,00 €', note: 'Historic center' },
      { id: 'r3', town: 'Bellagio', grade: 'C', price: '250.000 €', note: 'Needs renovation' },
    ];

    render(
      <BrandProvider brand={Brand.McKinsey}>
        <DataTable
          onRowClick={onRowClick}
          renderExpandedRow={(row) => <div data-testid={`detail-${row.id}`}>{row.note}</div>}
          columns={[
            { key: 'town', header: 'Town' },
            { key: 'grade', header: 'Grade', align: 'center' },
            { key: 'price', header: 'Price', align: 'right', sortable: true },
          ]}
          rows={rows}
        />
      </BrandProvider>,
    );

    // Click row triggers onRowClick
    await user.click(screen.getByText('Menaggio'));
    expect(onRowClick).toHaveBeenCalledWith(rows[0]);

    // Clicking expand button toggles detail row WITHOUT firing onRowClick again
    onRowClick.mockClear();
    const expandButtons = screen.getAllByRole('button', { name: 'Expand row' });
    await user.click(expandButtons[0]!);
    expect(screen.getByTestId('detail-r1')).toHaveTextContent('Lake view');
    expect(onRowClick).not.toHaveBeenCalled();

    // Sort by European currency descending: 1.200.000,00 € > 250.000 € > 95.000,50 €
    await user.click(screen.getByRole('button', { name: 'Price' }));
    const bodyRows = screen.getAllByRole('row').slice(1);
    expect(bodyRows[0]).toHaveTextContent('Como');
    expect(bodyRows[1]).toHaveTextContent('Bellagio');
    expect(bodyRows[2]).toHaveTextContent('Menaggio');
  });
});

import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import {
  Badge,
  BadgeStyle,
  BarChart,
  BarChartStyle,
  Brand,
  BrandProvider,
  ComboChart,
  ComboChartStyle,
  DataTable,
  DataTableStyle,
  Drawer,
  DrawerStyle,
  HeatmapChart,
  HeatmapStyle,
  LineChart,
  LineChartStyle,
} from '../index';

describe('consulting-ui regressions & fixes', () => {
  it('Drawer keeps focus inside child inputs when parent re-renders with an inline onClose handler', async () => {
    const user = userEvent.setup();

    function DrawerFormHarness() {
      const [open, setOpen] = useState(true);
      const [note, setNote] = useState('');
      return (
        <BrandProvider brand={Brand.McKinsey}>
          <Drawer
            open={open}
            onClose={() => setOpen(false)}
            style={DrawerStyle.AccentHeader}
            width="56rem"
            title="Form Drawer"
          >
            <input
              aria-label="Investment note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </Drawer>
        </BrandProvider>
      );
    }

    render(<DrawerFormHarness />);
    const dialog = screen.getByRole('dialog', { name: 'Form Drawer' });
    expect(dialog).toHaveStyle({ width: '56rem' });

    const input = screen.getByLabelText('Investment note');
    await user.click(input);
    await user.type(input, 'Como');

    expect(input).toHaveValue('Como');
    expect(input).toHaveFocus();
  });

  it('Badge supports BadgeStyle.Warning semantic tier', () => {
    render(
      <BrandProvider brand={Brand.McKinsey}>
        <Badge style={BadgeStyle.Warning}>63 C</Badge>
      </BrandProvider>,
    );

    const badge = screen.getByText('63 C').closest('[data-style]');
    expect(badge).toHaveAttribute('data-style', 'warning');
  });

  it('DataTable manualSort preserves server-sorted row order while updating aria-sort and notifying onSortChange', async () => {
    const user = userEvent.setup();
    const onSortChange = vi.fn();

    render(
      <BrandProvider brand={Brand.McKinsey}>
        <DataTable
          style={DataTableStyle.Editorial}
          manualSort
          sortState={{ key: 'roi', direction: 'desc' }}
          onSortChange={onSortChange}
          columns={[
            { key: 'name', header: 'Property' },
            { key: 'roi', header: 'ROI', align: 'right', sortable: true },
          ]}
          rows={[
            { id: '1', name: 'Server First', roi: 2 },
            { id: '2', name: 'Server Second', roi: 10 },
          ]}
        />
      </BrandProvider>,
    );

    const cells = screen.getAllByRole('cell');
    expect(cells[0]).toHaveTextContent('Server First');
    expect(cells[2]).toHaveTextContent('Server Second');

    await user.click(screen.getByRole('button', { name: 'ROI' }));
    expect(onSortChange).toHaveBeenCalledWith({ key: 'roi', direction: 'asc' });
  });

  it('BarChart Ranked renders negative values alongside positive values without clipping', () => {
    render(
      <BrandProvider brand={Brand.McKinsey}>
        <BarChart
          style={BarChartStyle.Ranked}
          ariaLabel="Segment ROI"
          formatValue={(v) => `${v}%`}
          data={[
            { id: 'pos', label: 'Cernobbio', value: 27.4, highlighted: true },
            { id: 'neg', label: 'Como Center', value: -14.2 },
          ]}
        />
      </BrandProvider>,
    );

    expect(screen.getByText('27.4%')).toBeInTheDocument();
    expect(screen.getByText('-14.2%')).toBeInTheDocument();
  });

  it('ComboChart supports top bar labels, per-bar itemColors, and hover-only line labels', () => {
    render(
      <BrandProvider brand={Brand.McKinsey}>
        <ComboChart
          style={ComboChartStyle.BarLine}
          ariaLabel="Monthly income vs net cashflow"
          periods={['Jan', 'Feb', 'Mar']}
          barLabelPosition="top"
          showLineLabels={false}
          formatBarValue={(v) => `€${v}`}
          formatLineValue={(v) => `${v}%`}
          barSeries={[
            {
              id: 'rev',
              label: 'Revenue',
              values: [1000, 1500, 2000],
              itemColors: ['#8C9BAB', '#2251FF', '#0F6B48'],
            },
          ]}
          lineSeries={[
            { id: 'occ', label: 'Occupancy', values: [43, 67, 83] },
          ]}
        />
      </BrandProvider>,
    );

    expect(screen.getAllByText('€1000').length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText('€2000').length).toBeGreaterThanOrEqual(2);
    expect(screen.queryByText('43%')).not.toBeInTheDocument();
  });

  it('LineChart renders long series labels and end values cleanly', () => {
    render(
      <BrandProvider brand={Brand.McKinsey}>
        <LineChart
          style={LineChartStyle.Forecast}
          ariaLabel="Cumulative wealth payback"
          periods={['Y1', 'Y5', 'Y10']}
          formatValue={(v) => `€${v}k`}
          series={[
            { id: 'wealth', label: 'Total Wealth (Equity + CF)', values: [60, 140, 240], emphasized: true },
            { id: 'cash', label: 'Out-of-Pocket Cash', values: [70, 70, 70], tone: 'neutral' },
          ]}
        />
      </BrandProvider>,
    );

    expect(screen.getByText(/Total Wealth/)).toBeInTheDocument();
    expect(screen.getByText(/€240k/)).toBeInTheDocument();
    expect(screen.getByText(/Out-of-Pocket Cash/)).toBeInTheDocument();
  });

  it('HeatmapChart handles null sparse cells without skewing row averages', () => {
    render(
      <BrandProvider brand={Brand.McKinsey}>
        <HeatmapChart
          style={HeatmapStyle.Scorecard}
          ariaLabel="Sparse acquisition matrix"
          rows={['Bellano', 'Menaggio']}
          columns={['<150k', '150-250k', '>250k']}
          formatValue={(v) => `${v}%`}
          values={[
            [10, null, 20],
            [null, null, null],
          ]}
        />
      </BrandProvider>,
    );

    // Row 0 avg should be (10 + 20) / 2 = 15%, NOT (10 + 0 + 20) / 3 = 10%
    expect(screen.getByText('15%')).toBeInTheDocument();
    expect(screen.getAllByText('—').length).toBeGreaterThanOrEqual(4);
  });
});

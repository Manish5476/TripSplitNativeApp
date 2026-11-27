import React, { useMemo } from 'react';

import { ScrollableTabs } from './ScrollableTabs';
import { SegmentedTabs } from './SegmentedTabs';

interface SegmentedControlProps {
  options: string[];
  selectedValue: string;
  onChange: (value: string) => void;
}

export function SegmentedControl({
  options,
  selectedValue,
  onChange,
}: SegmentedControlProps) {
  const tabs = useMemo(
    () => options.map(opt => ({ key: opt, label: opt })),
    [options],
  );

  if (tabs.length > 4) {
    return (
      <ScrollableTabs
        tabs={tabs}
        activeKey={selectedValue}
        onChange={onChange}
        size="sm"
      />
    );
  }

  return (
    <SegmentedTabs
      tabs={tabs}
      activeKey={selectedValue}
      onChange={onChange}
      size="sm"
    />
  );
}

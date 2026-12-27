import React from 'react';
import TestRenderer from 'react-test-renderer';
import DropdownField from '../../src/js/components/Fields/DropdownField';

const options = ['file', 'spotify', 'tunein'].map((value) => ({ value, label: value }));
const getLabel = (value) => TestRenderer
  .create(<DropdownField name="Sources" value={value} options={options} handleChange={() => {}} />)
  .root.findByProps({ className: 'text' })
  .children.filter((child) => typeof child === 'string').join('');

describe('<DropdownField />', () => {
  it('shows the selected and total number of options for a multi-select', () => {
    expect(getLabel(['spotify'])).toBe(' (1/3)');
    expect(getLabel([])).toBe(' (0/3)');
  });

  it('does not show a count for a single select', () => {
    expect(getLabel('spotify')).toBe('');
  });
});

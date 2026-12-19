import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { AppRoutes } from '@/app/App';
import { ProgressProvider } from '@/features/progress/ProgressContext';

function renderRoute(initialEntry: string) {
  return render(
    <ProgressProvider>
      <MemoryRouter initialEntries={[initialEntry]}>
        <AppRoutes />
      </MemoryRouter>
    </ProgressProvider>,
  );
}

describe('Phase 1 App Navigation & Companion Preferences', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('renders a learner-first home with four grade worlds and quiet family/teacher access', () => {
    renderRoute('/');

    expect(screen.getByRole('heading', { name: /Your next big idea starts here/i })).toBeInTheDocument();
    expect(screen.getByText('Nature & Logic Explorers')).toBeInTheDocument();
    expect(screen.getByText('Code & Pattern Builders')).toBeInTheDocument();
    expect(screen.getByText('Data & AI Investigators')).toBeInTheDocument();
    expect(screen.getByText('Responsible AI Innovators')).toBeInTheDocument();
    expect(screen.queryByText(/59\/59|G3-U1-M1|zero cloud/i)).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /For teachers and parents/i })).toBeInTheDocument();
  });

  it('navigates Grade Hub term filter and displays Unit 3.1 missions', async () => {
    const user = userEvent.setup();
    renderRoute('/grade/3');

    expect(screen.getByRole('heading', { name: 'Nature & Logic Explorers' })).toBeInTheDocument();
    expect(screen.getByText('Decomposition & Everyday Algorithms')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /More topics/i }));
    expect(screen.queryByText('Decomposition & Everyday Algorithms')).not.toBeInTheDocument();
    expect(screen.getByText('Smart vs. Regular Machines')).toBeInTheDocument();
  });

  it('renders playable MissionShell across representative grades and a friendly 404 on invalid IDs', () => {
    renderRoute('/mission/G3-U1-M1');
    expect(screen.getByRole('heading', { name: 'Everyday Algorithms' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Practise' })).toBeInTheDocument();

    renderRoute('/mission/G4-U2-M1');
    expect(screen.getByRole('heading', { name: 'Binary Basics' })).toBeInTheDocument();

    renderRoute('/mission/G5-U3-M2');
    expect(screen.getByRole('heading', { name: 'Hands-On Training' })).toBeInTheDocument();

    renderRoute('/mission/G6-U1-M1');
    expect(screen.getByRole('heading', { name: 'Pixel Matrices and Edges' })).toBeInTheDocument();

    renderRoute('/mission/G6-U4-M5');
    expect(screen.getByRole('heading', { name: 'Capstone Demo Day' })).toBeInTheDocument();

    renderRoute('/mission/G9-U9-M9');
    expect(screen.getByRole('heading', { name: /Mission ID not found/i })).toBeInTheDocument();
  });

  it('shows sequence card copy and complete accessible movement labels in the ML activity', async () => {
    const user = userEvent.setup();
    renderRoute('/mission/G5-U3-M1');
    await user.click(screen.getByRole('button', { name: 'Practise' }));

    expect(screen.queryByText(/G5-U3-M1|sample-classifier\.json/i)).not.toBeInTheDocument();
    expect(
      screen.getByText('Collect & label examples, then split into disjoint Train & Test sets'),
    ).toBeInTheDocument();
    const movementButtons = screen.getAllByRole('button', {
      name: /Move Step 1 \(Generate predictions on the unseen Test split/,
    });
    expect(movementButtons).toHaveLength(2);
    await user.click(movementButtons[1]!);
    expect(
      screen.getByText('Collect & label examples, then split into disjoint Train & Test sets'),
    ).toBeInTheDocument();
    expect(screen.queryByText(/undefined/i)).not.toBeInTheDocument();
  });

  it('filters Teacher Guide by grade and unit', async () => {
    const user = userEvent.setup();
    renderRoute('/teacher');

    expect(screen.getByText(/Showing 59 of 59 mission blocks/i)).toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText(/Filter by grade/i), '6');
    expect(screen.getByText(/Showing 14 of 59 mission blocks/i)).toBeInTheDocument();
  });
});

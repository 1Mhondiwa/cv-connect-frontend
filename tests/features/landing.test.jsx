import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Home from '../../src/pages/Home';
import { mockApi, refusal, renderApp } from '../helpers';

const CV = {
  first_name: 'Thandi', last_name: 'Nkosi', headline: 'Data Analyst', years_experience: 1,
  skills: Array.from({ length: 14 }, (_, index) => ({ name: `Skill ${index}` })), work_experience: [], education: [],
};
const file = (size = 10) => new File([new Uint8Array(size)], 'thandi.pdf', { type: 'application/pdf' });
const result = () => screen.getByRole('region', { name: 'What we read from it' });
const FILM = /interviews a freelancer by video/;
const choose = (chosen) => userEvent.upload(screen.getByLabelText(/try it with your own CV/), chosen);

beforeEach(() => vi.restoreAllMocks());

describe('the CV reader', () => {
  it('starts with an invented CV, then shows the visitor’s own', async () => {
    const api = mockApi({ 'POST /cv/read': { success: true, cv: CV } });
    renderApp(<Home />);
    expect(within(result()).getByRole('heading', { name: 'Amara Okafor' })).toBeInTheDocument();
    await choose(file());
    expect(await screen.findByRole('heading', { name: 'Thandi Nkosi' })).toBeInTheDocument();
    expect(api.sent('POST', '/cv/read')[0].get('cv').name).toBe('thandi.pdf');
    expect(result()).toHaveTextContent('1year of experience');
    expect(result()).toHaveTextContent('and 2 more');
    expect(within(result()).getByRole('link', { name: 'Join with this CV' })).toHaveAttribute('href', '/register');
  });

  it('accepts a dropped file, and explains what went wrong', async () => {
    mockApi({ 'POST /cv/read': () => { throw refusal(400, 'We could not read this file.'); } });
    renderApp(<Home />);
    fireEvent.drop(result(), { dataTransfer: { files: [file()] } });
    expect(await screen.findByText('We could not read this file.')).toBeInTheDocument();
    expect(within(result()).getByRole('heading', { name: 'Amara Okafor' })).toBeInTheDocument();
  });

  it('refuses a file that is too large before sending it', async () => {
    const api = mockApi();
    renderApp(<Home />);
    await choose(file(4 * 1024 * 1024 + 1));
    expect(await screen.findByText(/smaller than 4 MB/)).toBeInTheDocument();
    expect(api.calls).toHaveLength(0);
  });
});

describe('while scrolling', () => {
  let observers;
  const scrollTo = (target, isIntersecting = true) => act(() => observers.forEach(({ seen, report }) => seen.includes(target) && report([{ isIntersecting, target }])));

  beforeEach(() => {
    observers = [];
    vi.stubGlobal('IntersectionObserver', class {
      constructor(report) { this.report = report; this.seen = []; observers.push(this); }
      observe(target) { this.seen.push(target); }
      disconnect() {}
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  it('tells one hire in four steps, and marks the one in view', () => {
    renderApp(<Home />);
    const steps = within(screen.getByRole('navigation', { name: 'Steps of a hire' })).getAllByRole('link');
    expect(steps).toHaveLength(4);
    expect(steps[0]).toHaveAttribute('aria-current', 'step');
    scrollTo(document.getElementById('meet'));
    expect(steps[2]).toHaveAttribute('aria-current', 'step');
  });

  it('plays the film only while it is on the screen', () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue();
    const pause = vi.spyOn(HTMLMediaElement.prototype, 'pause').mockReturnValue();
    renderApp(<Home />);
    expect(play).not.toHaveBeenCalled();
    scrollTo(screen.getByLabelText(FILM));
    expect(play).toHaveBeenCalledOnce();
    scrollTo(screen.getByLabelText(FILM), false);
    expect(pause).toHaveBeenCalledOnce();
  });

  it('leaves the film still for people who asked for less motion', () => {
    vi.stubGlobal('matchMedia', (query) => ({ matches: query.includes('reduce') }));
    const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue();
    renderApp(<Home />);
    scrollTo(screen.getByLabelText(FILM));
    expect(play).not.toHaveBeenCalled();
  });

  it('starts again with the voice when somebody asks for it', async () => {
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue();
    renderApp(<Home />);
    const film = screen.getByLabelText(FILM);
    film.currentTime = 20;
    await userEvent.click(screen.getByRole('button', { name: 'Watch with sound' }));
    expect(film.muted).toBe(false);
    expect(film.currentTime).toBe(0);
    fireEvent(film, new Event('volumechange'));
    expect(screen.queryByRole('button', { name: 'Watch with sound' })).toBeNull();
    expect(film.querySelector('track')).toHaveAttribute('src', '/assets/video/tour.vtt');
  });
});

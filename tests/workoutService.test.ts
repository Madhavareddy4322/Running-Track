import { describe, it, expect } from 'vitest';
import { workoutService } from '@/services/workoutService';

const sampleWorkout = {
  id: 'test-1',
  type: 'running',
  date: new Date('2025-01-01T12:00:00Z').toISOString(),
  duration: 3600,
  pausedDuration: 0,
  distance: 5000,
  pace: 7.2,
  avgSpeed: 1.4,
  maxSpeed: 3.0,
  elevationGain: 12,
  calories: 600,
  route: [
    { latitude: 37.0, longitude: -122.0, timestamp: 1700000000000, altitude: 10, speed: 2.5 },
    { latitude: 37.0005, longitude: -122.0005, timestamp: 1700000001000, altitude: 12, speed: 2.6 },
  ],
  splits: [],
  notes: 'Test workout',
};

describe('workoutService serializers', () => {
  it('generates a valid GPX string with trkpt entries', () => {
    const gpx = workoutService.generateGPX(sampleWorkout as any);
    expect(gpx.startsWith('<?xml')).toBe(true);
    expect(gpx).toContain('<trkpt lat="37.0" lon="-122.0">');
    expect(gpx).toContain('<trkpt lat="37.0005" lon="-122.0005">');
    expect(gpx).toContain('<time>');
  });

  it('generates CSV with header and two rows', () => {
    const csv = workoutService.generateCSV(sampleWorkout as any);
    expect(csv.startsWith('timestamp,latitude,longitude,altitude,speed')).toBe(true);
    const lines = csv.split('\n');
    // header + 2 rows
    expect(lines.length).toBe(3);
    expect(lines[1]).toContain('37.0');
    expect(lines[2]).toContain('37.0005');
  });

  it('handles empty route gracefully', () => {
    const empty = { ...sampleWorkout, route: [] } as any;
    const gpx = workoutService.generateGPX(empty);
    expect(gpx).toContain('<trkseg>');
    expect(gpx).toContain('</trkseg>');
    expect(gpx).not.toContain('<trkpt');

    const csv = workoutService.generateCSV(empty);
    expect(csv.startsWith('timestamp,latitude,longitude,altitude,speed')).toBe(true);
    const lines = csv.split('\n');
    // header only
    expect(lines.length).toBe(1);
  });

  it('handles missing altitude and speed (empty fields in CSV)', () => {
    const route = [
      { latitude: 37, longitude: -122, timestamp: 1700000000000 },
      { latitude: 37.0005, longitude: -122.0005, timestamp: 1700000001000 }
    ];
    const w = { ...sampleWorkout, route } as any;
    const csv = workoutService.generateCSV(w);
    const lines = csv.split('\n');
    expect(lines.length).toBe(3);

    const cols1 = lines[1].split(',');
    expect(cols1[1]).toBe('37.0');
    expect(cols1[2]).toBe('-122.0');
    // altitude/speed empty
    expect(cols1[3]).toBe('');
    expect(cols1[4]).toBe('');

    const cols2 = lines[2].split(',');
    expect(cols2[1]).toBe('37.0005');
    expect(cols2[2]).toBe('-122.0005');
  });

  it('omits <time> in GPX when timestamp is missing and leaves empty csv timestamp', () => {
    const route = [
      { latitude: 37, longitude: -122 },
    ];
    const w = { ...sampleWorkout, route } as any;
    const gpx = workoutService.generateGPX(w);
    // should not include a <time> tag inside any <trkpt>
    expect(gpx).not.toMatch(/<trkpt[^>]*>\s*<time>/);

    const csv = workoutService.generateCSV(w);
    const lines = csv.split('\n');
    expect(lines[1].startsWith(',')).toBe(true); // empty timestamp column
  });

  it('handles large routes efficiently (100 points)', () => {
    const route = Array.from({ length: 100 }, (_, i) => ({
      latitude: 37 + i * 0.0001,
      longitude: -122 - i * 0.0001,
      timestamp: 1700000000000 + i * 1000,
      altitude: 10 + i,
      speed: 2.5 + i * 0.01,
    }));
    const w = { ...sampleWorkout, route } as any;
    const csv = workoutService.generateCSV(w);
    const lines = csv.split('\n');
    // header + 100 rows
    expect(lines.length).toBe(101);

    const gpx = workoutService.generateGPX(w);
    // expect 100 trkpt occurrences
    const count = (gpx.match(/<trkpt/g) || []).length;
    expect(count).toBe(100);
  });
});
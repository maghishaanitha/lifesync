import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Brain, Droplets, Dumbbell, Smile, Zap } from 'lucide-react';

const ARC_RADIUS = 94;
const NODE_RADIUS_PERCENT = (126 / 320) * 100;
const SEGMENT_SPAN = 100 / 6;
const ARC_GAP = 4.4;
const ARC_LENGTH = SEGMENT_SPAN - ARC_GAP;
const ARC_OFFSET = ARC_GAP / 2;

function buildNodes(signals) {
  const water = signals.water;
  const reading = signals.reading;
  const workout = signals.workout;
  const energy = signals.energy;
  const focus = signals.focus;
  const mood = signals.mood;

  return [
    {
      key: 'water',
      label: 'Water',
      icon: Droplets,
      to: '/daily#water',
      color: 'var(--nv-color-water-bright)',
      logged: water.logged,
      ratio: water.ratio,
      detail: `${water.value} of ${water.goal} glasses`,
      destination: 'water tracker',
    },
    {
      key: 'reading',
      label: 'Reading',
      icon: BookOpen,
      to: '/daily#reading',
      color: 'var(--nv-color-coral-bright)',
      logged: reading.logged,
      ratio: reading.ratio,
      detail: `${reading.value} of ${reading.goal} pages`,
      destination: 'reading counter',
    },
    {
      key: 'workout',
      label: 'Workout',
      icon: Dumbbell,
      to: '/daily#workouts',
      color: 'var(--nv-color-leaf-bright)',
      logged: workout.logged,
      ratio: workout.ratio,
      detail: workout.done ? 'done today' : 'not logged today',
      destination: 'weekly workouts',
    },
    {
      key: 'energy',
      label: 'Energy',
      icon: Zap,
      to: '/daily#energy-focus',
      color: 'var(--nv-color-energy-bright)',
      logged: energy.logged,
      ratio: energy.ratio,
      detail: energy.logged ? `${energy.value} of 5, ${energy.label.toLowerCase()}` : 'not rated yet',
      destination: 'energy and focus check-in',
    },
    {
      key: 'focus',
      label: 'Focus',
      icon: Brain,
      to: '/daily#energy-focus',
      color: 'var(--nv-color-iris-bright)',
      logged: focus.logged,
      ratio: focus.ratio,
      detail: focus.logged ? `${focus.value} of 5, ${focus.label.toLowerCase()}` : 'not rated yet',
      destination: 'energy and focus check-in',
    },
    {
      key: 'mood',
      label: 'Mood',
      icon: Smile,
      to: '/daily#mood',
      color: 'var(--nv-color-rose-bright)',
      logged: mood.logged,
      ratio: mood.ratio,
      detail: mood.logged ? mood.label : 'not logged yet',
      destination: 'mood check-in',
    },
  ];
}

/**
 * Today's balance rendered as six arcs on an orbit. Arcs show how complete
 * each signal is; the centre counts signals that have any log at all. Both
 * come from getDaySummary, so the dial and the signal cells always agree.
 */
export function OrbitDial({ summary }) {
  const [mounted, setMounted] = useState(false);
  const nodes = buildNodes(summary.signals);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setMounted(true));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  return (
    <div className="dial">
      <svg className="dial__svg" viewBox="0 0 320 320" aria-hidden="true" focusable="false">
        <circle className="dial__orbit dial__orbit--dashed" cx="160" cy="160" r="152" />
        <circle className="dial__orbit" cx="160" cy="160" r="126" />
        {nodes.map((node, index) => {
          const rotation = -90 + index * 60;
          const visibleArc = mounted ? ARC_LENGTH * node.ratio : 0;
          return (
            <g key={node.key} transform={`rotate(${rotation} 160 160)`}>
              <circle
                className="dial__track"
                cx="160"
                cy="160"
                r={ARC_RADIUS}
                pathLength="100"
                strokeDasharray={`${ARC_LENGTH} ${100 - ARC_LENGTH}`}
                strokeDashoffset={ARC_OFFSET}
              />
              <circle
                className="dial__arc"
                cx="160"
                cy="160"
                r={ARC_RADIUS}
                pathLength="100"
                style={{
                  strokeDasharray: `${visibleArc} ${100 - visibleArc}`,
                  strokeDashoffset: ARC_OFFSET,
                  opacity: node.ratio > 0 ? 1 : 0,
                  '--nv-arc-color': node.color,
                  transitionDelay: `${index * 70}ms`,
                }}
              />
            </g>
          );
        })}
      </svg>

      <div className="dial__core">
        <p className="dial__count">
          {summary.loggedCount}
          <span className="dial__count-total">/{summary.totalSignals}</span>
        </p>
        <p className="dial__caption">signals logged</p>
      </div>

      {nodes.map((node, index) => {
        const angle = ((-90 + index * 60) * Math.PI) / 180;
        const left = 50 + NODE_RADIUS_PERCENT * Math.cos(angle);
        const top = 50 + NODE_RADIUS_PERCENT * Math.sin(angle);
        const Icon = node.icon;
        return (
          <Link
            key={node.key}
            to={node.to}
            className="dial__node"
            style={{
              left: `${left}%`,
              top: `${top}%`,
              '--nv-node-color': node.color,
            }}
            data-logged={node.logged ? 'true' : 'false'}
            aria-label={`${node.label}: ${node.detail}. Open ${node.destination}.`}
            title={`${node.label}: ${node.detail}`}
          >
            <Icon className="icon" aria-hidden="true" />
          </Link>
        );
      })}

      <p className="sr-only">
        Today&apos;s balance is {summary.loggedCount} of {summary.totalSignals} signals logged, at{' '}
        {summary.balancePercent}% of the daily rhythm.
      </p>
    </div>
  );
}

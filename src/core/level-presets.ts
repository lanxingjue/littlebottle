import type { Level } from './types'

export const LEVELS: Level[] = [
  {
    capacity: 4,
    maxExtraEmpty: 2,
    order: ['red', 'blue', 'green', 'yellow'],
    crates: [
      {
        color: 'green',
        need: 1,
        contents: [
          { layers: [] },
          {
            layers: [
              { type: 'unknown', color: 'yellow' },
              { type: 'unknown', color: 'yellow' },
              { type: 'unknown', color: 'yellow' },
              { type: 'unknown', color: 'yellow' },
            ],
          },
        ],
      },
    ],
    bottles: [
      {
        layers: [
          { type: 'unknown', color: 'red' },
          { type: 'unknown', color: 'red' },
          { type: 'unknown', color: 'red' },
          { type: 'unknown', color: 'blue' },
        ],
      },
      {
        layers: [
          { type: 'unknown', color: 'blue' },
          { type: 'unknown', color: 'blue' },
          { type: 'unknown', color: 'green' },
          { type: 'unknown', color: 'green' },
        ],
      },
      {
        layers: [
          { type: 'unknown', color: 'yellow' },
          { type: 'unknown', color: 'green' },
          { type: 'unknown', color: 'red' },
          { type: 'unknown', color: 'blue' },
        ],
      },
      { layers: [] },
      { layers: [] },
    ],
  },
  {
    capacity: 4,
    maxExtraEmpty: 1,
    order: ['purple', 'orange', 'red'],
    crates: [
      {
        color: 'red',
        need: 1,
        contents: [
          { layers: [] },
          { layers: [] },
        ],
      },
    ],
    bottles: [
      {
        layers: [
          { type: 'unknown', color: 'purple' },
          { type: 'unknown', color: 'orange' },
          { type: 'unknown', color: 'red' },
          { type: 'unknown', color: 'purple' },
        ],
      },
      {
        layers: [
          { type: 'unknown', color: 'orange' },
          { type: 'unknown', color: 'red' },
          { type: 'unknown', color: 'orange' },
          { type: 'unknown', color: 'purple' },
        ],
      },
      {
        layers: [
          { type: 'unknown', color: 'red' },
          { type: 'unknown', color: 'purple' },
          { type: 'unknown', color: 'orange' },
          { type: 'unknown', color: 'red' },
        ],
      },
      { layers: [] },
    ],
  },
  {
    capacity: 4,
    maxExtraEmpty: 2,
    order: ['blue', 'green', 'yellow', 'gray'],
    crates: [
      {
        color: 'blue',
        need: 2,
        contents: [
          {
            layers: [
              { type: 'unknown', color: 'gray' },
              { type: 'unknown', color: 'gray' },
              { type: 'unknown', color: 'gray' },
              { type: 'unknown', color: 'gray' },
            ],
          },
        ],
      },
    ],
    bottles: [
      {
        layers: [
          { type: 'unknown', color: 'blue' },
          { type: 'unknown', color: 'green' },
          { type: 'unknown', color: 'yellow' },
          { type: 'unknown', color: 'gray' },
        ],
      },
      {
        layers: [
          { type: 'unknown', color: 'green' },
          { type: 'unknown', color: 'blue' },
          { type: 'unknown', color: 'yellow' },
          { type: 'unknown', color: 'blue' },
        ],
      },
      {
        layers: [
          { type: 'unknown', color: 'yellow' },
          { type: 'unknown', color: 'yellow' },
          { type: 'unknown', color: 'green' },
          { type: 'unknown', color: 'blue' },
        ],
      },
      { layers: [] },
      { layers: [] },
    ],
  },
]

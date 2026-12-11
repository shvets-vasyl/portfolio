import type { GridPoint } from "./glyphs"

export interface SnakeState {
  cols: number
  rows: number
  body: GridPoint[]
  direction: GridPoint
  next: GridPoint
  score: number
  lastTick: number
  over: boolean
  food: GridPoint
}

export const GAME_KEYS: Record<string, GridPoint> = {
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  w: [0, -1],
  s: [0, 1],
  a: [-1, 0],
  d: [1, 0],
}

function placeFood(snake: SnakeState) {
  let food: GridPoint
  do {
    food = [
      Math.floor(Math.random() * snake.cols),
      4 + Math.floor(Math.random() * (snake.rows - 8)),
    ]
  } while (snake.body.some((segment) => segment[0] === food[0] && segment[1] === food[1]))
  snake.food = food
}

export function createSnake(cols: number, rows: number): SnakeState {
  const x = cols >> 1
  const y = rows >> 1
  const snake: SnakeState = {
    cols,
    rows,
    body: [
      [x, y],
      [x - 1, y],
      [x - 2, y],
    ],
    direction: [1, 0],
    next: [1, 0],
    score: 0,
    lastTick: 0,
    over: false,
    food: [0, 0],
  }
  placeFood(snake)
  return snake
}

export function queueTurn(snake: SnakeState, x: number, y: number) {
  if (x === -snake.direction[0] && y === -snake.direction[1]) return
  snake.next = [x, y]
}

export function stepSnake(snake: SnakeState) {
  if (snake.over) return
  snake.direction = [snake.next[0], snake.next[1]]
  const head = snake.body[0]
  if (!head) return

  const next: GridPoint = [
    (head[0] + snake.direction[0] + snake.cols) % snake.cols,
    (head[1] + snake.direction[1] + snake.rows) % snake.rows,
  ]

  if (snake.body.some((segment) => segment[0] === next[0] && segment[1] === next[1])) {
    snake.over = true
    return
  }

  snake.body.unshift(next)
  if (next[0] === snake.food[0] && next[1] === snake.food[1]) {
    snake.score += 1
    placeFood(snake)
    return
  }
  snake.body.pop()
}

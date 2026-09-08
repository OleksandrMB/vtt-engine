import { beforeEach, describe, expect, it, vi } from "vitest"
import type { Token, SceneWithTokens } from "@vtt/shared"
import { useSceneStore } from "./store"

const GM_ID = "11111111-1111-1111-1111-111111111111"
const PLAYER_ID = "22222222-2222-2222-2222-222222222222"
const OTHER_ID = "33333333-3333-3333-3333-333333333333"
const SCENE_ID = "44444444-4444-4444-4444-444444444444"

const makeToken = (overrides: Partial<Token> = {}): Token => ({
  id: "token-a",
  sceneId: SCENE_ID,
  controlledBy: PLAYER_ID,
  tokenTemplateId: null,
  name: "Goblin",
  imageUrl: null,
  x: 0,
  y: 0,
  width: 1,
  height: 1,
  rotation: 0,
  layer: "token",
  visible: true,
  sort: 0,
  meta: {},
  updatedAt: new Date("2026-01-01T00:00:00.000Z"),
  ...overrides,
})

const makeScene = (tokens: Token[]): SceneWithTokens =>
  ({
    id: SCENE_ID,
    gameId: "game-1",
    name: "Cavern",
    backgroundUrl: null,
    gridSize: 50,
    dimensions: { width: 1000, height: 800 },
    gridOffset: { x: 0, y: 0 },
    tokens,
  }) as unknown as SceneWithTokens

const initialise = (tokens: Token[], isGM = false, userId = PLAYER_ID) =>
  useSceneStore
    .getState()
    .initializeScene({ scene: makeScene(tokens), isGM, currentUserId: userId })

beforeEach(() => {
  useSceneStore.getState().resetScene()
  useSceneStore.setState({ sendTokenMove: null })
})

describe("initializeScene", () => {
  it("splits tokens off the scene and seeds identity", () => {
    initialise([makeToken()], true, GM_ID)
    const state = useSceneStore.getState()

    expect(state.tokens).toHaveLength(1)
    expect(state.scene?.id).toBe(SCENE_ID)
    // tokens must not be duplicated onto the scene object
    expect(state.scene).not.toHaveProperty("tokens")
    expect(state.isGM).toBe(true)
    expect(state.currentUserId).toBe(GM_ID)
  })

  it("resets camera and selection, since it means a different scene", () => {
    initialise([makeToken()])
    useSceneStore.getState().setCamera({ x: 500, zoom: 3 })
    useSceneStore.getState().selectToken("token-a")

    initialise([makeToken({ id: "token-b" })])

    expect(useSceneStore.getState().camera).toEqual({ x: 0, y: 0, zoom: 1 })
    expect(useSceneStore.getState().selectedTokenId).toBeNull()
  })
})

describe("resyncScene", () => {
  it("refreshes tokens but preserves camera and selection", () => {
    initialise([makeToken()])
    useSceneStore.getState().setCamera({ x: 120, y: 80, zoom: 2 })
    useSceneStore.getState().selectToken("token-a")

    // what a post-reconnect refetch does: same scene, newer token data
    useSceneStore.getState().resyncScene({
      scene: makeScene([makeToken({ x: 300, y: 400 })]),
      currentUserId: PLAYER_ID,
      isGM: false,
    })

    const state = useSceneStore.getState()
    expect(state.tokens[0]).toMatchObject({ x: 300, y: 400 })
    // the player should not have their viewport yanked out from under them
    expect(state.camera).toEqual({ x: 120, y: 80, zoom: 2 })
    expect(state.selectedTokenId).toBe("token-a")
  })
})

describe("updateTokenPosition", () => {
  it("moves only the addressed token", () => {
    initialise([makeToken(), makeToken({ id: "token-b", x: 9, y: 9 })])

    useSceneStore.getState().updateTokenPosition("token-a", { x: 50, y: 60 })

    const [a, b] = useSceneStore.getState().tokens
    expect(a).toMatchObject({ id: "token-a", x: 50, y: 60 })
    expect(b).toMatchObject({ id: "token-b", x: 9, y: 9 })
  })

  it("is a no-op for an unknown id", () => {
    initialise([makeToken()])
    const before = useSceneStore.getState().tokens

    useSceneStore.getState().updateTokenPosition("ghost", { x: 1, y: 1 })

    expect(useSceneStore.getState().tokens).toEqual(before)
  })
})

describe("canControlToken", () => {
  it("denies everything when there is no identity yet", () => {
    useSceneStore.setState({ currentUserId: null, isGM: true })
    expect(useSceneStore.getState().canControlToken(makeToken())).toBe(false)
  })

  it("lets a GM control a token owned by someone else", () => {
    initialise([], true, GM_ID)
    const token = makeToken({ controlledBy: PLAYER_ID })
    expect(useSceneStore.getState().canControlToken(token)).toBe(true)
  })

  it("lets a player control their own token", () => {
    initialise([], false, PLAYER_ID)
    const token = makeToken({ controlledBy: PLAYER_ID })
    expect(useSceneStore.getState().canControlToken(token)).toBe(true)
  })

  it("stops a player controlling someone else's token", () => {
    initialise([], false, PLAYER_ID)
    const token = makeToken({ controlledBy: OTHER_ID })
    expect(useSceneStore.getState().canControlToken(token)).toBe(false)
  })

  it("stops a player controlling an unowned token", () => {
    initialise([], false, PLAYER_ID)
    const token = makeToken({ controlledBy: null })
    expect(useSceneStore.getState().canControlToken(token)).toBe(false)
  })
})

describe("applyAuthoritativeTokenUpdate", () => {
  const CURRENT = new Date("2026-01-01T00:00:00.000Z")
  const NEWER = new Date("2026-01-01T00:00:05.000Z")
  const OLDER = new Date("2025-12-31T23:59:55.000Z")

  it("applies a strictly newer update", () => {
    initialise([makeToken({ x: 0, updatedAt: CURRENT })])

    useSceneStore
      .getState()
      .applyAuthoritativeTokenUpdate(makeToken({ x: 999, updatedAt: NEWER }))

    expect(useSceneStore.getState().tokens[0]).toMatchObject({ x: 999 })
  })

  it("ignores a stale update", () => {
    initialise([makeToken({ x: 0, updatedAt: CURRENT })])

    useSceneStore
      .getState()
      .applyAuthoritativeTokenUpdate(makeToken({ x: 999, updatedAt: OLDER }))

    expect(useSceneStore.getState().tokens[0]).toMatchObject({ x: 0 })
  })

  it("ignores an update with an identical timestamp", () => {
    initialise([makeToken({ x: 0, updatedAt: CURRENT })])

    useSceneStore
      .getState()
      .applyAuthoritativeTokenUpdate(makeToken({ x: 999, updatedAt: CURRENT }))

    expect(useSceneStore.getState().tokens[0]).toMatchObject({ x: 0 })
  })

  // Regression: WS payloads are JSON.parse'd and never run through Zod, so
  // updatedAt arrives as an ISO string while the store holds a Date. Comparing
  // the two directly coerces to NaN, which silently defeated the guard and let
  // stale broadcasts overwrite newer local state.
  it("rejects a stale update that arrives as an ISO string", () => {
    initialise([makeToken({ x: 0, updatedAt: CURRENT })])

    useSceneStore.getState().applyAuthoritativeTokenUpdate({
      ...makeToken({ x: 999 }),
      updatedAt: OLDER.toISOString(),
    } as unknown as Token)

    expect(useSceneStore.getState().tokens[0]).toMatchObject({ x: 0 })
  })

  it("accepts a newer update that arrives as an ISO string", () => {
    initialise([makeToken({ x: 0, updatedAt: CURRENT })])

    useSceneStore.getState().applyAuthoritativeTokenUpdate({
      ...makeToken({ x: 999 }),
      updatedAt: NEWER.toISOString(),
    } as unknown as Token)

    expect(useSceneStore.getState().tokens[0]).toMatchObject({ x: 999 })
  })

  it("normalises updatedAt to a Date so the next comparison still works", () => {
    initialise([makeToken({ x: 0, updatedAt: CURRENT })])

    useSceneStore.getState().applyAuthoritativeTokenUpdate({
      ...makeToken({ x: 999 }),
      updatedAt: NEWER.toISOString(),
    } as unknown as Token)

    const stored = useSceneStore.getState().tokens[0]!
    expect(stored.updatedAt).toBeInstanceOf(Date)

    // and a subsequent stale string is still rejected against it
    useSceneStore.getState().applyAuthoritativeTokenUpdate({
      ...makeToken({ x: 1 }),
      updatedAt: CURRENT.toISOString(),
    } as unknown as Token)

    expect(useSceneStore.getState().tokens[0]).toMatchObject({ x: 999 })
  })

  it("leaves other tokens untouched and ignores unknown ids", () => {
    initialise([makeToken(), makeToken({ id: "token-b", x: 7 })])

    useSceneStore
      .getState()
      .applyAuthoritativeTokenUpdate(
        makeToken({ id: "ghost", x: 999, updatedAt: NEWER })
      )

    const state = useSceneStore.getState()
    expect(state.tokens).toHaveLength(2)
    expect(state.tokens[1]).toMatchObject({ id: "token-b", x: 7 })
  })
})

describe("sendTokenMove wiring", () => {
  it("is registered by the socket layer and cleared on teardown", () => {
    const send = vi.fn()

    useSceneStore.getState().setSendTokenMove(send)
    useSceneStore.getState().sendTokenMove?.("token-a", 10, 20)
    expect(send).toHaveBeenCalledWith("token-a", 10, 20)

    useSceneStore.getState().setSendTokenMove(null)
    expect(useSceneStore.getState().sendTokenMove).toBeNull()
  })
})

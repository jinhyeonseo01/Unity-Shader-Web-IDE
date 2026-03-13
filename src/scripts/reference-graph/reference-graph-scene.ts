import { NODE_HEIGHT, NODE_WIDTH, truncateMiddle, withLocalePrefix, type GraphFileMeta } from "./reference-graph-core";
import { ArrowUpRight, CircleDot, LocateFixed, Trash2 } from "lucide";
import { createLucideIcon, createSvgElement } from "./reference-graph-layout";
import {
  formatReferenceGraphText,
  type RefGraphTextParams,
  type ReferenceGraphTextKey,
} from "./i18n";
import type { GraphRenderCallbacks, GraphRuntimeState } from "./reference-graph-runtime-types";
import {
  NODE_ACTION_ICON_OFFSET,
  NODE_ACTION_RIGHT_SLOT_X,
  NODE_ACTION_SLOT_STEP,
  NODE_ACTION_SLOT_Y,
  NODE_DRAG_CLICK_SUPPRESS_MS,
  TOUCH_CONTEXT_CLICK_SUPPRESS_MS,
} from "./reference-graph-runtime-types";

function graphText(
  state: Pick<GraphRuntimeState, "locale">,
  key: ReferenceGraphTextKey,
  params?: RefGraphTextParams,
): string {
  return formatReferenceGraphText(state.locale, key, params);
}

function requireRenderCallbacks(state: GraphRuntimeState): GraphRenderCallbacks {
  if (!state.renderCallbacks) {
    throw new Error("reference-graph render callbacks are not initialized");
  }
  return state.renderCallbacks;
}

function resolveNodeActionSlotX(slotFromRight: number): number {
  return NODE_ACTION_RIGHT_SLOT_X - NODE_ACTION_SLOT_STEP * slotFromRight;
}

function isNodeActionTarget(target: Element | null): boolean {
  return Boolean(
    target?.closest("a") ||
      target?.closest(".shader-refgraph-node-root-button") ||
      target?.closest(".shader-refgraph-node-remove-button"),
  );
}

function promoteNodeToFront(state: GraphRuntimeState, fileId: string | null): void {
  if (!fileId) return;
  const nodeEl = state.nodeElements.get(fileId);
  if (!nodeEl) return;
  state.layout.nodesLayerEl.appendChild(nodeEl);
}

function pinHoverToNode(state: GraphRuntimeState, fileId: string): void {
  const callbacks = requireRenderCallbacks(state);
  state.pinnedHoverFileId = fileId;
  promoteNodeToFront(state, fileId);
  callbacks.setHoveredNode(state, fileId);
}

function createRootActionButton(state: GraphRuntimeState, fileId: string): SVGGElement {
  const callbacks = requireRenderCallbacks(state);
  const rootButtonEl = createSvgElement("g");
  const isCurrentRoot = fileId === state.selectedRootId;
  rootButtonEl.setAttribute(
    "class",
    `shader-refgraph-node-root-button${isCurrentRoot ? " is-current-root" : ""}`,
  );
  rootButtonEl.setAttribute(
    "transform",
    `translate(${resolveNodeActionSlotX(1)} ${NODE_ACTION_SLOT_Y})`,
  );
  rootButtonEl.setAttribute("role", "button");
  rootButtonEl.setAttribute("tabindex", "0");
  rootButtonEl.setAttribute("focusable", "true");
  rootButtonEl.setAttribute(
    "aria-label",
    isCurrentRoot
      ? graphText(state, "node.root.current", { fileId })
      : graphText(state, "node.root.set", { fileId }),
  );
  if (isCurrentRoot) {
    rootButtonEl.setAttribute("aria-disabled", "true");
  }

  const rootButtonHitEl = createSvgElement("rect");
  rootButtonHitEl.setAttribute("x", "0");
  rootButtonHitEl.setAttribute("y", "0");
  rootButtonHitEl.setAttribute("width", "16");
  rootButtonHitEl.setAttribute("height", "16");
  rootButtonHitEl.setAttribute("rx", "5");
  rootButtonHitEl.setAttribute("ry", "5");
  rootButtonHitEl.setAttribute("class", "shader-refgraph-node-root-button-hit");
  rootButtonEl.appendChild(rootButtonHitEl);

  const iconEl = createLucideIcon(CircleDot, {
    class: "shader-refgraph-node-root-button-icon",
    "stroke-width": 2,
    width: 16,
    height: 16,
  });
  iconEl.setAttribute("transform", `translate(${NODE_ACTION_ICON_OFFSET} ${NODE_ACTION_ICON_OFFSET}) scale(0.66)`);
  rootButtonEl.appendChild(iconEl);

  const activate = () => {
    if (fileId === state.selectedRootId) return;
    callbacks.selectRootFromInteraction(state, fileId, {
      resetViewport: true,
      freezeMotion: true,
      syncUrl: true,
    });
  };

  rootButtonEl.addEventListener("click", (event: MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    activate();
  });
  rootButtonEl.addEventListener("keydown", (event: KeyboardEvent) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    event.stopPropagation();
    activate();
  });

  return rootButtonEl;
}

function buildGraphNodeLinkHref(file: GraphFileMeta): string {
  const route = file.type === "shader" ? "edit" : "code";
  const url = `/ide/${route}/?file=${encodeURIComponent(file.fileId)}`;
  return withLocalePrefix(url);
}

function appendRouteLink(state: GraphRuntimeState, nodeEl: SVGGElement, file: GraphFileMeta): void {
  const href = buildGraphNodeLinkHref(file);
  const linkEl = createSvgElement("a");
  linkEl.setAttribute("href", href);
  linkEl.setAttribute("class", "shader-refgraph-node-open-link");
  linkEl.setAttribute("transform", `translate(${resolveNodeActionSlotX(0)} ${NODE_ACTION_SLOT_Y})`);
  linkEl.setAttribute("aria-label", graphText(state, "node.openViewer", { fileId: file.fileId }));

  const hitEl = createSvgElement("rect");
  hitEl.setAttribute("x", "0");
  hitEl.setAttribute("y", "0");
  hitEl.setAttribute("width", "16");
  hitEl.setAttribute("height", "16");
  hitEl.setAttribute("rx", "5");
  hitEl.setAttribute("ry", "5");
  hitEl.setAttribute("class", "shader-refgraph-node-open-link-hit");
  linkEl.appendChild(hitEl);

  const iconEl = createLucideIcon(ArrowUpRight, {
    class: "shader-refgraph-node-open-link-icon",
    "stroke-width": 2,
    width: 16,
    height: 16,
  });
  iconEl.setAttribute("transform", `translate(${NODE_ACTION_ICON_OFFSET} ${NODE_ACTION_ICON_OFFSET}) scale(0.66)`);
  linkEl.appendChild(iconEl);

  linkEl.addEventListener("click", (event: MouseEvent) => {
    event.stopPropagation();
  });
  nodeEl.appendChild(linkEl);
}

function createNodeRemoveButton(state: GraphRuntimeState, fileId: string): SVGGElement {
  const callbacks = requireRenderCallbacks(state);
  const removeButtonEl = createSvgElement("g");
  removeButtonEl.setAttribute("class", "shader-refgraph-node-remove-button");
  removeButtonEl.setAttribute(
    "transform",
    `translate(${resolveNodeActionSlotX(2)} ${NODE_ACTION_SLOT_Y})`,
  );
  removeButtonEl.setAttribute("role", "button");
  removeButtonEl.setAttribute("tabindex", "0");
  removeButtonEl.setAttribute("focusable", "true");
  removeButtonEl.setAttribute("aria-label", graphText(state, "node.remove.action", { fileId }));

  const hitEl = createSvgElement("rect");
  hitEl.setAttribute("x", "0");
  hitEl.setAttribute("y", "0");
  hitEl.setAttribute("width", "16");
  hitEl.setAttribute("height", "16");
  hitEl.setAttribute("rx", "5");
  hitEl.setAttribute("ry", "5");
  hitEl.setAttribute("class", "shader-refgraph-node-remove-button-hit");
  removeButtonEl.appendChild(hitEl);

  const iconEl = createLucideIcon(Trash2, {
    class: "shader-refgraph-node-remove-button-icon",
    "stroke-width": 2,
    width: 16,
    height: 16,
  });
  iconEl.setAttribute("transform", `translate(${NODE_ACTION_ICON_OFFSET} ${NODE_ACTION_ICON_OFFSET}) scale(0.66)`);
  removeButtonEl.appendChild(iconEl);

  const removeNode = () => {
    callbacks.removeTransientNode(state, fileId);
  };

  removeButtonEl.addEventListener("click", (event: MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    removeNode();
  });
  removeButtonEl.addEventListener("keydown", (event: KeyboardEvent) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    event.stopPropagation();
    removeNode();
  });

  return removeButtonEl;
}

export function renderTraversalScene(state: GraphRuntimeState): void {
  const callbacks = requireRenderCallbacks(state);
  state.renderedEdges = [];
  state.nodeElements.clear();
  state.layout.edgesLayerEl.replaceChildren();
  state.layout.nodesLayerEl.replaceChildren();
  state.layout.arrowsLayerEl.replaceChildren();

  for (const edge of state.currentTraversal?.edges || []) {
    const pathEl = createSvgElement("path");
    const edgeClassName = edge.isAuxiliaryPrimary
      ? "shader-refgraph-edge is-aux-primary"
      : edge.isCycle
        ? "shader-refgraph-edge is-cycle"
        : "shader-refgraph-edge";
    const arrowClassName = edge.isAuxiliaryPrimary
      ? "shader-refgraph-edge-arrow is-aux-primary"
      : edge.isCycle
        ? "shader-refgraph-edge-arrow is-cycle"
        : "shader-refgraph-edge-arrow";
    pathEl.setAttribute("class", edgeClassName);
    state.layout.edgesLayerEl.appendChild(pathEl);

    const arrowEl = createSvgElement("path");
    arrowEl.setAttribute("class", arrowClassName);
    arrowEl.setAttribute("marker-end", `url(#${state.layout.markerId})`);
    state.layout.arrowsLayerEl.appendChild(arrowEl);

    let labelEl: SVGTextElement | null = null;
    if (edge.count > 1) {
      labelEl = createSvgElement("text");
      labelEl.setAttribute("class", "shader-refgraph-edge-label");
      labelEl.setAttribute("text-anchor", "middle");
      labelEl.textContent = `x${edge.count}`;
      state.layout.edgesLayerEl.appendChild(labelEl);
    }

    state.renderedEdges.push({
      edge,
      pathEl,
      arrowEl,
      labelEl,
    });
  }

  for (const traversedNode of state.currentTraversal?.nodes || []) {
    const meta = state.model.filesById.get(traversedNode.fileId);
    if (!meta) continue;
    const relevanceScore = state.rootScores.get(meta.fileId)?.combined ?? 0;

    const nodeEl = createSvgElement("g");
    const classNames = ["shader-refgraph-node", `is-${meta.type}`];
    if (meta.fileId === state.selectedRootId) {
      classNames.push("is-root");
    }
    nodeEl.setAttribute("class", classNames.join(" "));
    nodeEl.setAttribute("data-rg-node", "true");
    nodeEl.setAttribute("data-file-id", meta.fileId);
    nodeEl.setAttribute("tabindex", "0");
    nodeEl.setAttribute("role", "button");
    nodeEl.style.setProperty("--rg-score", relevanceScore.toFixed(3));
    nodeEl.setAttribute("aria-label", `${meta.fileId} (focus node, relevance ${Math.round(relevanceScore * 100)})`);

    const titleEl = createSvgElement("title");
    titleEl.textContent = meta.fileId;
    nodeEl.appendChild(titleEl);

    const cardEl = createSvgElement("rect");
    cardEl.setAttribute("x", "0");
    cardEl.setAttribute("y", "0");
    cardEl.setAttribute("rx", "12");
    cardEl.setAttribute("ry", "12");
    cardEl.setAttribute("width", String(NODE_WIDTH));
    cardEl.setAttribute("height", String(NODE_HEIGHT));
    nodeEl.appendChild(cardEl);

    const typeEl = createSvgElement("text");
    typeEl.setAttribute("x", "12");
    typeEl.setAttribute("y", "18");
    typeEl.setAttribute("class", "shader-refgraph-node-kind");
    typeEl.textContent = meta.type.toUpperCase();
    nodeEl.appendChild(typeEl);

    const nameEl = createSvgElement("text");
    nameEl.setAttribute("x", "12");
    nameEl.setAttribute("y", "38");
    nameEl.setAttribute("class", "shader-refgraph-node-name");
    nameEl.textContent = truncateMiddle(meta.basename, 35);
    nodeEl.appendChild(nameEl);

    const dirEl = createSvgElement("text");
    dirEl.setAttribute("x", "12");
    dirEl.setAttribute("y", "57");
    dirEl.setAttribute("class", "shader-refgraph-node-dir");
    dirEl.textContent = truncateMiddle(meta.directory || "(root)", 40);
    nodeEl.appendChild(dirEl);

    const scoreEl = createSvgElement("text");
    scoreEl.setAttribute("x", String(NODE_WIDTH - 10));
    scoreEl.setAttribute("y", "57");
    scoreEl.setAttribute("text-anchor", "end");
    scoreEl.setAttribute("class", "shader-refgraph-node-score");
    scoreEl.textContent = String(Math.round(relevanceScore * 100));
    nodeEl.appendChild(scoreEl);

    nodeEl.appendChild(createRootActionButton(state, meta.fileId));
    appendRouteLink(state, nodeEl, meta);
    nodeEl.appendChild(createNodeRemoveButton(state, meta.fileId));

    nodeEl.addEventListener("pointerdown", (event: PointerEvent) => {
      const target = event.target as Element | null;
      if (isNodeActionTarget(target)) {
        return;
      }
      callbacks.startNodeDrag(state, event, nodeEl, meta.fileId);
    });

    nodeEl.addEventListener("pointerenter", () => {
      callbacks.setHoveredNode(state, meta.fileId);
    });
    nodeEl.addEventListener("pointerleave", () => {
      callbacks.setHoveredNode(state, null);
    });
    nodeEl.addEventListener("focus", () => {
      callbacks.setHoveredNode(state, meta.fileId);
    });
    nodeEl.addEventListener("blur", () => {
      callbacks.setHoveredNode(state, null);
    });

    nodeEl.addEventListener("click", (event: MouseEvent) => {
      const target = event.target as Element | null;
      if (isNodeActionTarget(target)) {
        return;
      }

      if (performance.now() - state.lastTouchSecondaryActionAt < TOUCH_CONTEXT_CLICK_SUPPRESS_MS) {
        event.preventDefault();
        return;
      }

      const lastDraggedNode = state.lastDraggedNode;
      if (
        lastDraggedNode &&
        lastDraggedNode.fileId === meta.fileId &&
        performance.now() - lastDraggedNode.timestamp < NODE_DRAG_CLICK_SUPPRESS_MS
      ) {
        return;
      }

      callbacks.freezeSimulationMotion(state);
      pinHoverToNode(state, meta.fileId);
      callbacks.markInteracting(state);
    });

    nodeEl.addEventListener("keydown", (event: KeyboardEvent) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      callbacks.freezeSimulationMotion(state);
      pinHoverToNode(state, meta.fileId);
      callbacks.markInteracting(state);
    });

    state.nodeElements.set(meta.fileId, nodeEl);
    state.layout.nodesLayerEl.appendChild(nodeEl);
  }

  promoteNodeToFront(state, state.selectedRootId);
  promoteNodeToFront(state, state.pinnedHoverFileId);
}

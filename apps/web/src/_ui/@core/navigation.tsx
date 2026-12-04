import type { CSSProperties, TransitionEvent } from 'react';
import type {
  DrawerActionHelpers, DrawerNavigationState, DrawerRouterOptions, NavigatorTypeBagBase,
  ParamListBase, StackActionHelpers, StackNavigationState, StackRouterOptions,
  StaticConfig, TypedNavigator,
} from '@react-navigation/native';
import type {
  DrawerGestureConfig, DrawerGestureOptions, DrawerPhase, DrawerPosition, DrawerProps,
  DrawerType, LinkProps, NativeEvent, PressEvent, StackNavigatorProps,
  DrawerNavigatorProps, DrawerNavigationOptions, DrawerNavigationEventMap,
  StackNavigationOptions, StackNavigationEventMap,
 } from './types';
import {
  useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState,
} from 'react';
import { useDrag } from '@use-gesture/react';
import {
  createNavigatorFactory, DrawerActions, DrawerRouter, StackActions, StackRouter,
  useNavigation, useNavigationBuilder,
} from '@react-navigation/native';
import { resolveBreakpoint, useMediaQuery } from './theme';
import { mergeRefs } from './utilities';
import { useLayerBehavior, } from './provider-components';
import { PressElement, ViewElement } from './ui-components';
import styles from './style.module.css';


// // STATE MACHINE ========================================================================
export {
  NavigationContainer, useNavigation, useRoute, useFocusEffect, useIsFocused,
  useNavigationState, useNavigationContainerRef,
  StackActions, DrawerActions,
} from '@react-navigation/native';
// // ======================================================================================


// LINK =================================================================================
/**
 * Something about how `<a href/>` is better for this component on web, which I guess
 * makes sense. But that's more of a patch thing if it does get annoying. But I'm holding
 * back because of desktop (you don't typically open new tabs on desktop apps)
 */
export const Link = ({
  route, params, replace,
  onPress, onPressIn, onPressOut, onLongPress, onPressMove, onHoverIn, onHoverOut,
  children, id, style, theme, a11y, testID, ref,
  onLayout,
  delayLongPress = 500,
  disabled = false, 
}: LinkProps) => {

  const { dispatch } = useNavigation();

  const handlePress = useCallback((event: NativeEvent<PressEvent>) => {
    dispatch(
      replace ?
        StackActions.replace(route, params) :
        StackActions.push(route, params)
    );
    onPress?.(event);
  }, [dispatch, StackActions, onPress]);

  const accessibility = { role: 'link', ...a11y, };

  return (
    <PressElement
      onPress={ handlePress }
      onPressIn={ onPressIn }
      onPressOut={ onPressOut }
      onLongPress={ onLongPress }
      onPressMove={ onPressMove }
      onHoverIn={ onHoverIn }
      onHoverOut={ onHoverOut }
      onLayout={ onLayout }
      delayLongPress={ delayLongPress }
      disabled={ disabled }
      style={ style }
      theme={ theme }
      id={ id }
      testID={ testID }
      ref={ ref }
      a11y={ accessibility }
    >
      { children }
    </PressElement>
  );
}
// ======================================================================================


// DRAWER ===============================================================================
// Utils ————————————————————————————————————————————————————————————————————————————————
const resolveStyle = ({
  type, drawerPosition, interactive, isPermanent,
  animating, style, progress, drawerWidth,
}: {
  type: DrawerType;
  drawerPosition: DrawerPosition;
  interactive: boolean;
  isPermanent: boolean;
  animating: boolean;
  style?: CSSProperties;
  progress: number;
  drawerWidth?: number;
}) => {
  const classes = [
    styles.drawer,
    styles[`drawer--${type}`],
    styles[`drawer--${drawerPosition}`],
    interactive && !isPermanent && styles['drawer--interactive'],
    animating && styles['drawer--animating'],
  ].filter(Boolean).join(' ');

  const cssVars = {
    ...style,
    '--drawer-width': `${drawerWidth ?? 0}px`,
    '--drawer-progress': isPermanent ? 1 : progress,
  } as CSSProperties;

  return { classes, cssVars, };
}


// Core —————————————————————————————————————————————————————————————————————————————————
const settle_fallback_ms = 540; // covers reduced motion/zero-duration where 'transitionend' never fires


const useDrawerPhase = (open: boolean) => {
  const [phase, setPhase] = useState<DrawerPhase>(open ? 'open' : 'closed');
  const [progress, setProgress] = useState(open ? 1 : 0);
  const [dragging, setDragging] = useState(false);

  // mount at 0 first, then move to 1 on second frame so browser has a start value (??)
  useEffect(() => {
    setDragging(false); // cancel any in-flight drag if `open` flipped externally
    if (open) {
      setPhase(currentPhase => currentPhase === 'open' ? currentPhase : 'opening');
      let secondFrame = 0;
      const firstFrame = requestAnimationFrame(() => {
        secondFrame = requestAnimationFrame(() => setProgress(1));
      });
      return () => {
        cancelAnimationFrame(firstFrame);
        if (secondFrame) cancelAnimationFrame(secondFrame);
      }
    }
    setPhase(currentPhase => currentPhase === 'closed' ? currentPhase : 'closing'); // reverse transition when `open` flipped mid-flight
    setProgress(0);
  }, [open]);

  const settle = useCallback(() => {
    setPhase(currentPhase => (
      currentPhase === 'opening' && progress === 1 ? 'open' :
      currentPhase === 'closing' && progress === 0 ? 'closed' :
      currentPhase
    ));
  }, [progress]);

  useEffect(() => {
    if (phase !== 'opening' && phase !== 'closing') return;
    if (dragging) return; // never settle mid-drag
    const timer = setTimeout(settle, settle_fallback_ms);
    return () => {
      clearTimeout(timer);
    }
  }, [phase, dragging, settle]);


  const startDrag = useCallback(() => {
    setDragging(true);
    setPhase(currentPhase => currentPhase === 'closed' ? 'opening' : currentPhase); // mount panel
  }, []);

  const endDrag = useCallback((target: boolean) => {
    setDragging(false);
    setProgress(target ? 1 : 0);
    setPhase(target ? 'opening' : 'closing');
  }, []);

  // attach to the panel only, ignore transitions bubbling up from its children
  const handleTranstitionEnd = useCallback((event: TransitionEvent<HTMLElement>) => {
    if (event.target === event.currentTarget) settle();
  }, [settle]);

  return ({
    phase,
    progress,
    setProgress,
    onTranstitionEnd: handleTranstitionEnd,
    mounted: phase !== 'closed',  // keeps panel in DOM while it animates out
    interactive: phase === 'opening' || phase === 'open', // focus trapping and dismissal end when closing starts
    animating: (phase === 'opening' || phase === 'closing') && !dragging,
    dragging,
    startDrag,
    endDrag,
  });
}


export const useDrawerGesture = ({
  open, enabled, position, edgeWidth, minDistance, minVelocity, gestureConfig, rootRef,
  panelRef, panelWidthRef,
  onOpen, onClose, startDrag, setProgress, endDrag,
}: DrawerGestureOptions) => {
  const suppressClick = useRef(false);
  const active = useRef(false);
  const direction = position === 'left' ? 1 : -1;

  const progressAt = (movementX: number) => {
    const width = panelWidthRef.current || panelRef.current?.offsetWidth || 270; // panel not yet mounted on first frame
    const value = (open ? 1 : 0) +(movementX *direction) /width;
    return Math.min(1, Math.max(0, value));
  }
  const threshold = gestureConfig.activeOffsetX
    ? Math.min(Math.abs(gestureConfig.activeOffsetX[0]), Math.abs(gestureConfig.activeOffsetX[1]))
    : minDistance;

  useDrag(({
    first, last, tap, event, cancel,
    xy: [x],
    movement: [movementX, movementY],
    direction: [directionX],
    velocity: [velocityX],
  }) => {
    if (tap) return;

    // some shit about gating activation and committing on drag
    if (!active.current && gestureConfig.failOffsetY) {
      const foo = gestureConfig.failOffsetY;
      if (movementY < foo[0] || movementY > foo[1]) return cancel();
    }

    if (first) {
      const root = rootRef.current;
      if (!root) return cancel();
      const rect = root.getBoundingClientRect();
      const startX = x -movementX;  // threshold means `xy` has already moved past the start
      const fromEdge = position === 'left' ? startX -rect.left : rect.right -startX;
      const opening = movementX *direction > 0;
      if (open === opening || (!open && fromEdge > edgeWidth)) return cancel();
      if ((event as PointerEvent).pointerType === 'mouse') return cancel(); // ignore drag for mouse pointer
      active.current = true;
      startDrag();
    }
    if (!active.current) return;
    if (!last) return setProgress(progressAt(movementX));

    active.current = false;
    const target = velocityX > minVelocity ? directionX *direction > 0 : progressAt(movementX) > .5;
    suppressClick.current = true; // click after 'pointerup' mustn't hit the scrim
    setTimeout(() => {
      suppressClick.current = false;
    }, 0);
    endDrag(target);
    if (target && !open) onOpen();
    else if (!target && open) onClose();
  }, {
    target: rootRef,
    enabled,
    axis: 'x',
    filterTaps: true,
    threshold,
    eventOptions: { passive: false, },
  });

  return { suppressClick, };
}


export const Drawer = ({
  children, id, theme, style, a11y, testID, ref,
  onLayout,
  open, drawerWidth, overlayStyle,
  onOpen, onClose, renderDrawerContent, configureGestureHandler,
  drawerType = 'front',
  drawerPosition = 'left',
  swipeEnabled = true,
  swipeEdgeWidth = 27,
  swipeMinDistance = 9,
  swipeMinVelocity = .5,
}: DrawerProps) => {

  const { breakpoint, } = useMediaQuery();
  const type = resolveBreakpoint(drawerType, breakpoint) ?? 'front';
  const isPermanent = type === 'permanent';

  const {
    phase, interactive, animating, progress, mounted,
    onTranstitionEnd, startDrag, endDrag, setProgress,
  } = useDrawerPhase(open);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const panelWidthRef = useRef(0);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null); // main content inert while drawer is modal
  const elementRef = useMemo(() => mergeRefs(rootRef, ref), [ref]);

  // track panel width so drag math doesn't thrash layout on every frame
  useLayoutEffect(() => {
    const element = panelRef.current;
    if (!element) return;
    const measure = () => {
      panelWidthRef.current = element.offsetWidth;
    }
    measure();
    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(element);
    return () => {
      resizeObserver.disconnect();
    }
  }, [mounted]);

  const gestureConfig = useMemo<DrawerGestureConfig>(() => {
    const defaults: DrawerGestureConfig = {
      activeOffsetX: [-swipeMinDistance, swipeMinDistance],
    };
    return configureGestureHandler?.(defaults) ?? defaults;
  }, [swipeMinDistance, configureGestureHandler]);

  const { suppressClick, } = useDrawerGesture({
    open, rootRef, panelRef, panelWidthRef, gestureConfig,
    startDrag, endDrag, setProgress, onOpen, onClose,
    enabled: swipeEnabled && !isPermanent,
    position: drawerPosition,
    edgeWidth: swipeEdgeWidth,
    minDistance: swipeMinDistance,
    minVelocity: swipeMinVelocity,
  });

  // capture on activation, restore only when panel is fully gone
  const previouslyFocused = useRef<HTMLElement | null>(null);
  const wasInteractive = useRef(false);

  useLayoutEffect(() => {
    if (!interactive || isPermanent || wasInteractive.current) return;
    previouslyFocused.current = document.activeElement as HTMLElement | null;
    wasInteractive.current = true;
  }, []);

  useEffect(() => {
    if (phase !== 'closed' || !wasInteractive.current) return;
    previouslyFocused.current?.focus?.();
    previouslyFocused.current = null;
    wasInteractive.current = false;
  }, [phase]);
  
  useLayerBehavior({
    active: interactive && !isPermanent,
    panelRef,
    onDismiss: onClose,
    dismissOnOutside: false,  // scrim handles dismissal, drag would double-fire
    restoreFocus: false,  // handled after slide-out (above)
  });

  // `useLayoutEffect` because focus restore in `useLayerBehavior` runs in a passive
  // cleanup, and `focus()` fails on inert elements
  useLayoutEffect(() => {
    if (contentRef.current) contentRef.current.inert = interactive && !isPermanent;
  }, [interactive, isPermanent]);

  const handleClickScrim = () => {
    if (!suppressClick.current) onClose();
  }

  const { classes, cssVars, } = resolveStyle({
    type, drawerPosition, interactive, isPermanent, animating,
    style, progress, drawerWidth,
  });

  return (
    <ViewElement
      classes={ classes }
      theme={ theme }
      style={ cssVars }
      id={ id }
      testID={ testID }
      ref={ elementRef }
      onLayout={ onLayout }
    >
      { ((isPermanent || mounted) && renderDrawerContent) &&
        <ViewElement
          classes={ styles['drawer__panel'] }
          a11y={{ role: 'dialog', ...a11y, }}
          ref={ panelRef }
        >
          { renderDrawerContent() }
        </ViewElement>
      }
      <ViewElement classes={ styles['drawer__main'] }>
        <ViewElement
          classes={ styles['drawer__content'] }
          ref={ contentRef }
        >
          { children }
        </ViewElement>
        { !isPermanent &&
          <div
            className={ styles['drawer__scrim'] }
            style={ overlayStyle }
            onClick={ handleClickScrim }
            onTransitionEnd={ onTranstitionEnd }
          />
        }
      </ViewElement>
    </ViewElement>
  );
}
// ======================================================================================


// STACK NAVIGATOR ======================================================================
// Types ————————————————————————————————————————————————————————————————————————————————
export type StackTypeBag<
  ParamList extends ParamListBase = ParamListBase,
  NavigatorID extends string | undefined = string | undefined,
> = {
  ParamList: ParamList;
  NavigatorID: NavigatorID;
  State: StackNavigationState<ParamList>;
  ScreenOptions: StackNavigationOptions;
  EventMap: StackNavigationEventMap;
  NavigationList: Record<keyof ParamList, never>;
  Navigator: typeof StackNavigator;
};


// Core —————————————————————————————————————————————————————————————————————————————————
/**
 * - Web doesn't preserve state (screen or stack? What's the difference anyway?) when a
 * screen is popped and the screen is unmounted because it is out of focus.
 * It is remounted on `goBack`.
 * - Rapid-navigation batching may desync counts
 * - `goBack()` twice in one tick loses one URL move
 * - No custom path mapping
 */
const StackNavigator = ({ children, screenOptions, ...rest }: StackNavigatorProps) => {
  const { state, descriptors, navigation, render, } = useNavigationBuilder<
    StackNavigationState<ParamListBase>,
    StackRouterOptions,
    StackActionHelpers<ParamListBase>,
    StackNavigationOptions,
    StackNavigationEventMap
  >(StackRouter, { ...rest, children, screenOptions, });

  const prevRef = useRef<{ routeName: string; count: number } | null>(null);
  const fromPopstateRef = useRef(false);
  const userInitiatedBackRef = useRef(false);

  // state to URL sync on push/replace/pop
  useEffect(() => {
    const routeName = state.routes[state.index]?.name ?? '';
    const count = state.routes.length;
    const prev = prevRef.current;
    prevRef.current = { routeName, count };
    const targetUrl = '/' + routeName;
    if (!prev) {
      if (window.location.pathname !== targetUrl) window.history.replaceState({ route: routeName }, '', targetUrl);
      return;
    }
    if (routeName === prev.routeName) return;
    if (fromPopstateRef.current) {
      fromPopstateRef.current = false;
      return; // URL already moved by browser
    }

    if (count > prev.count) window.history.pushState({ route: routeName }, '', targetUrl);
    else if (count === prev.count) window.history.replaceState({ route: routeName }, '', targetUrl);
    else {
      userInitiatedBackRef.current = true;
      window.history.back();
    }
  }, [state]);

  // URL to state sync on `popstate`
  useEffect(() => {
    const onPopState = () => {
      if (userInitiatedBackRef.current) {
        userInitiatedBackRef.current = false;
        return;
      }
      fromPopstateRef.current = true;
      navigation.goBack();
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [navigation]);

  const focusedKey = state.routes[state.index]?.key;
  const focused = focusedKey ? descriptors[focusedKey] : null;

  return render(focused?.render() ?? null);
}


export const createStackNavigator = <
  const ParamList extends ParamListBase,
  const NavigatorID extends string | undefined = string | undefined,
  const TypeBag extends NavigatorTypeBagBase = StackTypeBag<ParamList, NavigatorID>,
  const Config extends StaticConfig<TypeBag> = StaticConfig<TypeBag>
>(config?: Config): TypedNavigator<TypeBag, Config> => (
  createNavigatorFactory(StackNavigator)(config) as TypedNavigator<TypeBag, Config>
);
// ======================================================================================


// DRAWER NAVIGATOR =====================================================================
// Types ————————————————————————————————————————————————————————————————————————————————
type DrawerTypeBag<
  ParamList extends ParamListBase = ParamListBase,
  NavigatorID extends string | undefined = string | undefined
> = {
  ParamList: ParamList;
  NavigatorID: NavigatorID;
  State: DrawerNavigationState<ParamList>;
  ScreenOptions: DrawerNavigationOptions;
  EventMap: DrawerNavigationEventMap;
  NavigationList: Record<keyof ParamList, never>;
  Navigator: typeof DrawerNavigator;
};


// Core —————————————————————————————————————————————————————————————————————————————————
const DrawerNavigator = ({
  screenOptions, drawerContent,
  drawerWidth, overlayStyle, drawerType, drawerPosition, swipeEnabled, swipeEdgeWidth,
  swipeMinDistance, swipeMinVelocity,
  configureGestureHandler,
  children, id, theme, style, a11y, testID, ref,
  onLayout, ...rest
}: DrawerNavigatorProps) => {

  const { state, descriptors, navigation, render, } = useNavigationBuilder<
    DrawerNavigationState<ParamListBase>,
    DrawerRouterOptions,
    DrawerActionHelpers<ParamListBase>,
    DrawerNavigationOptions,
    DrawerNavigationEventMap
  >(DrawerRouter, { ...rest, children, screenOptions, });

  const drawerEntry = [...state.history]
    .reverse()
    .find(history => history.type === 'drawer');

  const focusedKey = state.routes[state.index]?.key;
  const focused = focusedKey ? descriptors[focusedKey] : null;

  const panel = drawerContent?.({ state, descriptors, navigation, });

  return render(
    <Drawer
      open={ drawerEntry?.status === 'open' }
      onOpen={ () => navigation.dispatch(DrawerActions.openDrawer()) }
      onClose={ () => navigation.dispatch(DrawerActions.closeDrawer()) }
      renderDrawerContent={ () => panel }
      drawerPosition={ drawerPosition }
      drawerType={ drawerType }
      drawerWidth={ drawerWidth }
      swipeEnabled={ swipeEnabled }
      swipeEdgeWidth={ swipeEdgeWidth }
      swipeMinDistance={ swipeMinDistance }
      swipeMinVelocity={ swipeMinVelocity }
      overlayStyle={ overlayStyle }
      configureGestureHandler={ configureGestureHandler }
      theme={ theme }
      style={ style }
      id={ id }
      testID={ testID }
      ref={ ref }
      a11y={ a11y }
      onLayout={ onLayout }
    >
      { focused?.render() ?? null }
    </Drawer>
  );
}


export const createDrawerNavigator = <
  const ParamList extends ParamListBase,
  const NavigatorID extends string | undefined = string | undefined,
  const TypeBag extends NavigatorTypeBagBase = DrawerTypeBag<ParamList, NavigatorID>,
  const Config extends StaticConfig<TypeBag> = StaticConfig<TypeBag>
>(config?: Config): TypedNavigator<TypeBag, Config> => (
  createNavigatorFactory(DrawerNavigator)(config) as TypedNavigator<TypeBag, Config>
);
// ======================================================================================

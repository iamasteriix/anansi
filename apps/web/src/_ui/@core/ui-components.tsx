import type {
  ChangeEvent, FocusEvent, KeyboardEvent, PointerEvent, UIEvent,
} from 'react';
import type { Virtualizer } from '@tanstack/react-virtual';
import type {
  PressElementProps, PressElementState, PressEvent, TextInputElementProps,
  TsGlass, ViewElementProps, ScrollViewElementProps, ScrollViewHandle,
  VirtualizedListProps, ViewToken, ListSlot, TextElementProps,
} from './types';
import {
  createContext, createElement, isValidElement, useCallback, useContext, useEffect,
  useImperativeHandle, useLayoutEffect, useMemo, useRef, useState,
} from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { useMediaQuery } from './theme';
import { mergeRefs, resolveA11y, } from './utilities';
import styles from './style.module.css';


// UTILS ================================================================================
export const resolveGlassStyle = (
  glass: boolean | TsGlass | undefined,
): string => {
  if (!glass) return '';
  const options = glass === true ? {} : glass;
  return [
    styles.glass,
    styles[`glass--tint-${options.tint ?? 'raised'}`],
    styles[`glass--intensity-${options.intensity ?? 'base'}`],
    options.interactive && styles['glass--interactive'],
  ].filter(Boolean).join(' ');
}


const parseTargetId = (id: string | undefined) => {
  const parsed = parseInt(id || '', 10);
  return Number.isNaN(parsed) ? null : parsed;
}


/**
 * @see https://reactnative.dev/docs/pressevent
 */
const pressPayload = (event: PointerEvent<HTMLElement>): PressEvent => {
  const payload: PressEvent = {
    identifier: event.pointerId,
    locationX: event.nativeEvent.offsetX,
    locationY: event.nativeEvent.offsetY,
    pageX: event.pageX,
    pageY: event.pageY,
    target: parseTargetId(event.currentTarget.id),
    timestamp: event.timeStamp,
    changedTouches: [],
    touches: [],
  };
  payload.changedTouches = [payload];
  payload.touches = [payload];
  return payload;
}


const keyboardPressPayload = (event: KeyboardEvent<HTMLElement>): PressEvent => ({
  identifier: -1,
  locationX: 0,
  locationY: 0,
  pageX: 0,
  pageY: 0,
  target: parseTargetId(event.currentTarget.id),
  timestamp: event.timeStamp,
  changedTouches: [],
  touches: [],
});
// ======================================================================================


// VIEW =================================================================================
// src/ui/view-element.tsx
export const ViewElement = ({
  children, id, theme, a11y, style, testID, ref,
  onLayout,
  classes,
}: ViewElementProps & { classes?: string; }) => {

  const layoutRef = useRef<HTMLDivElement | null>(null);
  const elementRef = useMemo(() => mergeRefs(layoutRef, ref), [ref]);

  useEffect(() => {
    const element = layoutRef.current;
    if (!element || !onLayout) return;
    const resizeObserver = new ResizeObserver(entries => entries.forEach(entry => {
      const { width, height, x, y, } = entry.contentRect;
      onLayout({
        nativeEvent: {
          layout: { width, height, x, y, },
          target: parseTargetId(entry.target.id),
        },
      });
    }));
    resizeObserver.observe(element);
    return () => {
      resizeObserver.disconnect();
    }
  }, [onLayout]);

  const { cssProperties, } = useMediaQuery(theme, style);                         // resolve styling at media query level
  const className = [styles['view-element'], classes].filter(Boolean).join(' ');  // merge css classes
  const accessibility = resolveA11y(a11y);                                        // resolve accessibility props

  return (
    <div
      className={ className }
      style={ cssProperties }
      id={ id }
      data-testid={ testID }
      ref={ elementRef }
      { ...accessibility }
    >
      { children }
    </div>
  );
}
// ======================================================================================


// PRESS ================================================================================
// src/ui/press-element.tsx
export const PressElement = ({
  onPress, onPressIn, onPressOut, onLongPress, onPressMove, onHoverIn, onHoverOut,
  children, id, style, theme, a11y, testID, ref, classes,
  onLayout,
  delayLongPress = 500,
  disabled = false, 
}: PressElementProps & { classes?: string; }) => {

  const [pressed, setPressed] = useState(false);
  
  const timer = useRef<number | undefined>(undefined);  // ReturnType<typeof setTimeout> is number
  const isLongFired = useRef(false);
  const isKeyPress = useRef(false);

  const layoutRef = useRef<HTMLDivElement | null>(null);
  const elementRef = useMemo(() => mergeRefs(layoutRef, ref), [ref]);

  useEffect(() => {
    const element = layoutRef.current;
    if (!element || !onLayout) return;
    const resizeObserver = new ResizeObserver(entries => entries.forEach(entry => {
      const { width, height, x, y, } = entry.contentRect;
      onLayout({
        nativeEvent: {
          layout: { width, height, x, y, },
          target: parseTargetId(entry.target.id),
        },
      });
    }));
    resizeObserver.observe(element);
    return () => {
      resizeObserver.disconnect();
    }
  }, [onLayout]);

  const clearTimer = useCallback(() => {
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = undefined;
    }
  }, []);

  const handlePointerDown = useCallback((event: PointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    setPressed(true);
    isLongFired.current = false;
    onPressIn?.({ nativeEvent: pressPayload(event) });
    if (onLongPress) {
      timer.current = setTimeout(
        () => {
          isLongFired.current = true;
          onLongPress({ nativeEvent: pressPayload(event) });
        },
        delayLongPress
      );
    }
  }, [disabled, onPressIn, onLongPress, delayLongPress]);

  const handlePointerUp = useCallback((event: PointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    setPressed(false);
    clearTimer();
    onPressOut?.({ nativeEvent: pressPayload(event) });
    if (!isLongFired.current) onPress?.({ nativeEvent: pressPayload(event) });
  }, [disabled, onPressOut, onPress, setPressed, clearTimer]);

  const handlePointerCancel = useCallback(() => {
    setPressed(false);
    clearTimer();
    isLongFired.current = false;
    isKeyPress.current = false;
  },
  [clearTimer]);

  const handlePointerEnter = useCallback((event: PointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    onHoverIn?.({ nativeEvent: pressPayload(event) });
  },
  [disabled, onHoverIn]);

  const handlePointerLeave = useCallback((event: PointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    if (event.buttons === 0) onHoverOut?.({ nativeEvent: pressPayload(event) });
    if (!isKeyPress.current) handlePointerCancel();
  }, [disabled, onHoverOut, handlePointerCancel]);

  const handlePointerMove = useCallback((event: PointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    onPressMove?.({ nativeEvent: pressPayload(event) });
  }, [disabled, onPressMove]);

  const handleKeyDown = useCallback((event: KeyboardEvent<HTMLDivElement>) => {
    if (disabled || event.repeat) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      isKeyPress.current = true;
      setPressed(true);
      isLongFired.current = false;
      onPressIn?.({ nativeEvent: keyboardPressPayload(event) });
    }
  }, [disabled, onPressIn]);

  const handleKeyUp = useCallback((event: KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      setPressed(false);
      clearTimer();
      onPressOut?.({ nativeEvent: keyboardPressPayload(event) });
      if (!isLongFired.current) onPress?.({ nativeEvent: keyboardPressPayload(event) });
      isKeyPress.current = false;
    }
  }, [disabled, onPressOut, onPress, clearTimer]);

  const state: PressElementState = { pressed, disabled, };
  const content = typeof children === 'function' ? children(state) : children;

  const { cssProperties } = useMediaQuery(theme, style);
  const className = [styles['press-element'], classes].filter(Boolean).join(' ');
  const accessibility = resolveA11y({
    role: 'button',
    ...a11y,
    state: { ...a11y?.state, disabled, },
  });

  return (
    <div
      className={ className }
      style={ cssProperties }
      onPointerDown={ handlePointerDown }
      onPointerUp={ handlePointerUp }
      onPointerEnter={ handlePointerEnter }
      onPointerLeave={ handlePointerLeave }
      onPointerMove={ handlePointerMove }
      onPointerCancel={ handlePointerCancel }
      onKeyDown={ handleKeyDown }
      onKeyUp={ handleKeyUp }
      id={ id }
      tabIndex={ disabled ? -1 : 0 }
      data-testid={ testID }
      ref={ elementRef }
      { ...accessibility }
    >
      { content }
    </div>
  );
}
// ======================================================================================


// TEXT =================================================================================
// src/ui/text-element.tsx
const TextContext = createContext(false);


export const TextElement = ({
  children, id, style, theme, a11y, testID, ref,
  onLayout,
  classes,
}: TextElementProps & { classes?: string; }) => {
  
  const isNested = useContext(TextContext); // determine whether component has nested children with context
  const Component = isNested ? 'span' : 'p';

  const layoutRef = useRef<HTMLParagraphElement | null>(null);
  const elementRef = useMemo(() => mergeRefs(layoutRef, ref), [ref]);

  useEffect(() => {
    const element = layoutRef.current;
    if (!element || !onLayout) return;
    const resizeObserver = new ResizeObserver(entries => entries.forEach(entry => {
      const { width, height, x, y, } = entry.contentRect;
      onLayout({
        nativeEvent: {
          layout: { width, height, x, y, },
          target: parseTargetId(entry.target.id),
        },
      });
    }));
    resizeObserver.observe(element);
    return () => {
      resizeObserver.disconnect();
    }
  }, [onLayout]);

  const { cssProperties, } = useMediaQuery(theme, style);
  const accessibility = resolveA11y(a11y);

  return (
    <TextContext.Provider value={ true }>
      <Component
        className={ classes }
        style={ cssProperties }
        id={ id }
        data-testid={ testID }
        ref={ elementRef }
        { ...accessibility }
      >
        { children }
      </Component>
    </TextContext.Provider>
  );
}
// ======================================================================================


// TEXT INPUT ===========================================================================
export const TextInputElement = ({
  id, theme, style, a11y, testID, ref,
  autoComplete, autoFocus, defaultValue, inputMode, maxLength, placeholder,
  readOnly, value,
  onBlur, onChange, onChangeText, onFocus, onKeyPress, onPressIn, onPressOut, onScroll,
  onSelectionChange, onSubmitEditing, onEndEditing, onContentSizeChange,
  onLayout,
  classes,
  rows = 1,
  editable = true,
  submitBehavior = 'submit',
}: TextInputElementProps & { classes?: string }) => {

  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const elementRef = useMemo(() => mergeRefs(inputRef, ref), [ref]);

  // document-level selectionchange filtered to this element
  useEffect(() => {
    const element = inputRef.current;
    if (!element || !onSelectionChange) return;
    const handler = () => {
      if (document.activeElement !== element) return;
      onSelectionChange({
        nativeEvent: {
          selection: {
            start: element.selectionStart ?? 0,
            end: element.selectionEnd ?? 0,
        }},
      });
    }
    document.addEventListener('selectionchange', handler);
    return () => {
      document.removeEventListener('selectionchange', handler);
    }
  }, [onSelectionChange]);

  // ResizeObserver on the textarea
  useEffect(() => {
    const element = inputRef.current;
    if (!element || !onContentSizeChange) return;
    const resizeObserver = new ResizeObserver(entries => entries.forEach(entry => {
      const { width, height } = entry.contentRect;
      onContentSizeChange({
        nativeEvent: { contentSize: { width, height }},
      });
    }));
    resizeObserver.observe(element);
    return () => {
      resizeObserver.disconnect();
    }
  }, [onContentSizeChange]);

  // ResizeObserver on the textarea
  useEffect(() => {
    const element = inputRef.current;
    if (!element || !onLayout) return;
    const resizeObserver = new ResizeObserver(entries => entries.forEach(entry => {
      const { width, height, x, y } = entry.contentRect;
      onLayout({
        nativeEvent: {
          layout: { width, height, x, y },
          target: parseTargetId(entry.target.id),
        },
      });
    }));
    resizeObserver.observe(element);
    return () => {
      resizeObserver.disconnect();
    }
  }, [onLayout]);

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    onChange?.({
      nativeEvent: {
        text: event.target.value,
        eventCount: 0,
        target: parseTargetId(event.currentTarget.id),
      },
    });
    onChangeText?.(event.target.value);
  };

  const handleFocus = (event: FocusEvent<HTMLTextAreaElement>) => {
    onFocus?.({ nativeEvent: { target: parseTargetId(event.currentTarget.id) } });
  }

  const handleBlur = (event: FocusEvent<HTMLTextAreaElement>) => {
    onBlur?.({ nativeEvent: { target: parseTargetId(event.currentTarget.id) } });
    onEndEditing?.({
      nativeEvent: {
        text: event.currentTarget.value,
        eventCount: 0,
        target: parseTargetId(event.currentTarget.id),
      },
    });
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    onKeyPress?.({ nativeEvent: { key: event.key, }});
    if (event.key === 'Enter' && submitBehavior === 'submit' && !event.shiftKey) {
      event.preventDefault();
      onSubmitEditing?.({
        nativeEvent: {
          text: event.currentTarget.value,
          eventCount: 0,
          target: parseTargetId(event.currentTarget.id),
      }});
    }
  }

  const handleScroll = (event: UIEvent<HTMLTextAreaElement>) => {
    onScroll?.({
      nativeEvent: {
        contentOffset: {
          x: event.currentTarget.scrollLeft,
          y: event.currentTarget.scrollTop,
      }},
    });
  }
  
  const { cssProperties, } = useMediaQuery(theme, style);
  const className = [styles['text-input-element'], classes].filter(Boolean).join(' ');
  const accessibility = resolveA11y({
    ...a11y,
    state: {
      ...a11y?.state,
      disabled: !editable || a11y?.state?.disabled,
    },
  });

  return (
    <textarea
      className={ className }
      style={ cssProperties }
      autoComplete={ autoComplete }
      autoFocus={ autoFocus }
      defaultValue={ defaultValue}
      disabled={ !editable }
      inputMode={ inputMode }
      maxLength={ maxLength }
      placeholder={ placeholder }
      readOnly={ readOnly }
      rows={ rows }
      value={ value }
      onChange={ handleChange }
      onFocus={ handleFocus }
      onBlur={ handleBlur }
      onKeyDown={ handleKeyDown }
      onPointerDown={ event => onPressIn?.({ nativeEvent: pressPayload(event), }) }
      onPointerUp={ event => onPressOut?.({ nativeEvent: pressPayload(event), }) }
      id={ id }
      onScroll={ handleScroll }
      data-testid={ testID }
      ref={ elementRef }
      { ...accessibility }
    />
  );
}
// ======================================================================================


// SCROLL VIEW ==========================================================================
export const ScrollViewElement = ({
  children, id, theme, style, a11y, testID, ref,
  onContentSizeChange, onLayout, onScroll,
  horizontal = false,
  scrollEnabled = true,
  showsScrollIndicator = true,
  classes,
}: ScrollViewElementProps & { classes?: string }) => {

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);

  // expose imperative methods
  // pretentious way of saying we're connecting the methods from outside with the ones here
  useImperativeHandle(ref, () => ({
    scrollTo: ({ x, y, animated = true, }) => {
      scrollRef.current?.scrollTo({
        left: x,
        top: y,
        behavior: animated ? 'smooth' : 'instant',
      });
    },
    scrollToEnd: ({ animated = true } = {}) => {
      const element = scrollRef.current;
      if (!element) return;
      element.scrollTo({
        left: horizontal ? element.scrollWidth : undefined,
        top: horizontal ? undefined : element.scrollHeight,
        behavior: animated ? 'smooth' : 'instant',
      });
    },
    getScrollableNode: () => scrollRef.current,
  }), [horizontal]);

  // listen for scroll events
  useEffect(() => {
    const element = scrollRef.current;
    if (!element || !onScroll) return;
    const handler = () => onScroll({
      nativeEvent: {
        contentOffset: {
          x: element.scrollLeft,
          y: element.scrollTop,
        },
        contentSize: {
          width: element.scrollWidth,
          height: element.scrollHeight,
        },
        layoutMeasurement: {
          width: element.clientWidth,
          height: element.clientHeight,
        },
      },
    });
    element.addEventListener('scroll', handler, { passive: true, });
    return () => {
      element.removeEventListener('scroll', handler);
    }
  }, [onScroll]);

  useEffect(() => {
    const element = contentRef.current;
    if (!element || !onContentSizeChange) return;
    const resizeObserver = new ResizeObserver(entries => entries.forEach(({ contentRect }) => {
      onContentSizeChange(contentRect.width, contentRect.height);
    }));
    resizeObserver.observe(element);
    return () => {
      resizeObserver.disconnect();
    }
  }, [onContentSizeChange]);

  const containerClasses = [
    classes,
    styles['scroll-view-element'],
    horizontal && styles['scroll-view-element--horizontal'],
    !scrollEnabled && styles['scroll-view-element--disabled'],
    !showsScrollIndicator && styles['scroll-view-element--hide-indicator'],
  ].filter(Boolean).join(' ');

  const contentClasses = [
    styles['scroll-view-element__content'],
    horizontal && styles['scroll-view-element__content--horizontal'],
  ].filter(Boolean).join(' ');

  return (
    <ViewElement
      classes={ containerClasses }
      theme={ theme }
      style={ style }
      id={ id }
      a11y={ a11y }
      testID={ testID }
      ref={ scrollRef }
      onLayout={ onLayout }
    >
      <ViewElement
        classes={ contentClasses }
        ref={ contentRef }
      >
        { children }
      </ViewElement>
    </ViewElement>
  );
}
// ======================================================================================


// VIRTUALIZED LIST ====================================================================
const default_item_size = 45;


export const VirtualizedList = <T, D>({
  id, theme, style, a11y, testID, ref,
  onLayout,
  data, extraData, initialScrollIndex, windowSize, viewabilityConfig,
  onEndReachedThreshold, ListEmptyComponent, ListFooterComponent, ListHeaderComponent,
  ItemSeparatorComponent,
  getItem, getItemCount, renderItem, keyExtractor, getItemLayout, onEndReached,
  onViewableItemsChanged,
  horizontal, scrollEnabled, showsScrollIndicator,
  onContentSizeChange, onScroll,
}: VirtualizedListProps<T, D>) => {

  const headerRef = useRef<HTMLDivElement | null>(null);
  const footerRef = useRef<HTMLDivElement | null>(null);
  const [headerHeight, setHeaderHeight] = useState(0);
  const [footerHeight, setFooterHeight] = useState(0);

  useLayoutEffect(() => {
    const element = headerRef.current;
    if (!element) {
      setHeaderHeight(0);
      return;
    }
    const measure = () => setHeaderHeight(element.offsetHeight);
    measure();
    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(element);
    return () => {
      resizeObserver.disconnect();
    }
  }, [ListHeaderComponent]);

  useLayoutEffect(() => {
    const element = footerRef.current;
    if (!element) {
      setFooterHeight(0);
      return;
    }
    const measure = () => setFooterHeight(element.offsetHeight);
    measure();
    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(element);
    return () => {
      resizeObserver.disconnect();
    }
  }, [ListFooterComponent]);
  
  const scrollRef = useRef<ScrollViewHandle>(null);
  const count = getItemCount(data as D);
  const endReachedRef = useRef(false);
  const viewableRef = useRef<Map<string, ViewToken<T>>>(new Map());
  
  // latest props in a ref so `onChnage` stays referentially stable (???)
  const propsRef = useRef({
    data, onEndReached, onEndReachedThreshold, onViewableItemsChanged, viewabilityConfig,
    getItem, keyExtractor, count, horizontal,
  });
  propsRef.current = {
    data, onEndReached, onEndReachedThreshold, onViewableItemsChanged, viewabilityConfig,
    getItem, keyExtractor, count, horizontal,
  };

  const handleChange = useCallback((instance: Virtualizer<HTMLDivElement, Element>) => {
    const props = propsRef.current;
    const virtualItems = instance.getVirtualItems();
    const scrollElement = instance.scrollElement;

    // only measure once the tail is mounted; before that scrollHeight isn't final
    if (props.onEndReached && props.count > 0 && scrollElement && virtualItems.length > 0) {
      const last = virtualItems[virtualItems.length - 1];
      if (last.index >= props.count - 1) {
        const viewport = props.horizontal ? scrollElement.clientWidth : scrollElement.clientHeight;
        const remaining = props.horizontal ? scrollElement.scrollWidth -scrollElement.scrollLeft -viewport : scrollElement.scrollHeight -scrollElement.scrollTop -viewport;
        const thresholdPx = (props.onEndReachedThreshold ?? .5) * viewport;
        if (remaining <= thresholdPx) {
          if (!endReachedRef.current) {
            endReachedRef.current = true;
            props.onEndReached({ distanceFromEnd: remaining, });
          }
        } else endReachedRef.current = false;
      } else endReachedRef.current = false;
    }

    if (props.onViewableItemsChanged && scrollElement && virtualItems.length > 0) {
      const cfg = props.viewabilityConfig ?? {};
      const offset = props.horizontal ? scrollElement.scrollLeft : scrollElement.scrollTop;
      const viewport = props.horizontal ? scrollElement.clientWidth : scrollElement.clientHeight;
      const viewStart = offset;
      const viewEnd = offset + viewport;
      const itemPercentMin = cfg.itemVisiblePercentThreshold ?? 45;
      const areaPercentMin = cfg.viewAreaCoveragePercentThreshold;

      const nowMap = new Map<string, ViewToken<T>>();
      for (const virtualItem of virtualItems) {
        const visibleLen = Math.max(0, Math.min(virtualItem.end, viewEnd) -Math.max(virtualItem.start, viewStart));
        const itemLen = virtualItem.end -virtualItem.start;
        if (itemLen <= 0) continue;
        const itemPercent = (visibleLen /itemLen) *100;
        const areaPercent = viewport > 0 ? (visibleLen /viewport) *100 : 0;
        const isViewable = areaPercentMin != null ? areaPercent >= areaPercentMin : itemPercent >= itemPercentMin;
        if (!isViewable) continue;
        const item = props.getItem(props.data as D, virtualItem.index);
        const key = props.keyExtractor ? props.keyExtractor(item, virtualItem.index) : String(virtualItem.index);
        nowMap.set(key, {
          item,
          key,
          index: virtualItem.index,
          isViewable: true,
        });
      }

      const prevMap = viewableRef.current;
      const changed: ViewToken<T>[] = [];
      for (const [key, value] of nowMap) if (!prevMap.has(key)) changed.push(value);
      for (const [key, value] of prevMap) if (!nowMap.has(key)) changed.push({ ...value, isViewable: false });
      viewableRef.current = nowMap;

      if (changed.length > 0) props.onViewableItemsChanged({ viewableItems: [...nowMap.values()], changed });
    }
  }, []);

  useEffect(() => {
    endReachedRef.current = false;
  }, [count]);

  const virtualizer = useVirtualizer({
    count,
    getScrollElement: () => scrollRef.current?.getScrollableNode() ?? null,
    estimateSize: index => getItemLayout ? getItemLayout(data, index).length : default_item_size,
    getItemKey: index => keyExtractor
      ? keyExtractor(getItem(data as D, index), index)
      : String(index),
    overscan: 6,
    scrollMargin: headerHeight,
    paddingEnd: footerHeight,
    onChange: handleChange,
  });

  // ah, ok this might be beginning to click
  useImperativeHandle(ref, () => ({
    scrollTo: options => scrollRef.current?.scrollTo(options),
    scrollToEnd: options => scrollRef.current?.scrollToEnd(options),
    getScrollableNode: () => scrollRef.current?.getScrollableNode() ?? null,
    scrollToIndex: ({
      index,
      animated = true,
      viewPosition = 0,
    }) => {
      virtualizer.scrollToIndex(index, {
        align: viewPosition === .5 ? 'center' : viewPosition === 1 ? 'end' : 'start',
        behavior: animated ? 'smooth' : 'instant',
      });
    },
    scrollToOffset: ({ offset, animated = true, }) => {
      virtualizer.scrollToOffset(offset, { behavior: animated ? 'smooth' : 'auto' });
    },
  }), [virtualizer]);

  const renderSlot = (slot: ListSlot) => {
    if (!slot) return null;
    return isValidElement(slot) ? slot : createElement(slot);
  }

  return (
    <ScrollViewElement
      horizontal={ horizontal }
      scrollEnabled={ scrollEnabled }
      showsScrollIndicator={ showsScrollIndicator }
      onContentSizeChange={ onContentSizeChange }
      onScroll={ onScroll }
      id={ id }
      theme={ theme }
      style={ style }
      a11y={ a11y }
      testID={ testID }
      ref={ scrollRef }
      onLayout={ onLayout }
    >
      { ListHeaderComponent &&
        <ViewElement
          classes={ styles['virtualized-list__header'] }
          ref={ headerRef }
        >
          { renderSlot(ListHeaderComponent) }
        </ViewElement>
      }
      {
        count === 0 ? (
          ListEmptyComponent &&
          <ViewElement classes={ styles['virtualized-list__empty'] }>
            { renderSlot(ListEmptyComponent) }
          </ViewElement>
        )
        :
        <ViewElement
          classes={ styles['virtualized-list__content'] }
          style={{ height: virtualizer.getTotalSize() }}
        >
          { virtualizer.getVirtualItems().map(row => (
            <div
              key={ row.key }
              data-index={ row.index }
              ref={ getItemLayout ? undefined : virtualizer.measureElement }
              className={ styles['virtualized-list__item'] }
              style={{
                height: getItemLayout ? row.size : undefined,
                transform: `translateY(${row.start}px)`,
              }}
            >
              {
                renderItem({
                  item: getItem(data as D, row.index),
                  index: row.index,
                })
              }
              { ItemSeparatorComponent && row.index < count -1 &&
                createElement(ItemSeparatorComponent)
              }
            </div>
          ))
          }
        </ViewElement>
      }
      { ListFooterComponent &&
        <ViewElement
          classes={ styles['virtualized-list__footer'] }
          ref={ footerRef }
        >
          { renderSlot(ListFooterComponent) }
        </ViewElement>
      }
    </ScrollViewElement>
  );
}
// =====================================================================================

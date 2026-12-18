import { useCallback, useEffect, useRef, useState } from 'react';

import { useTranslation } from 'react-i18next';

import { ButtonBeta as Button, Flex } from '../../../../components';
import { IconRafterLeft, IconRafterRight } from '../../../icons/components';
import BookCard from './BookCard';
import { BookLoansSelectionItem } from './models';

export interface BookLoansSelectionProps {
  /** Books of the current selection. */
  books: BookLoansSelectionItem[];
}

/**
 * "Sélection du moment" section of the book loans widget: a horizontal carousel
 * of books, paged with previous/next buttons.
 */
const BookLoansSelection = ({ books }: BookLoansSelectionProps) => {
  const { t } = useTranslation();
  const scrollerRef = useRef<HTMLUListElement>(null);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  const updateScrollState = useCallback(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    // 1px tolerance to absorb sub-pixel rounding of scroll positions
    const maxScrollLeft = scroller.scrollWidth - scroller.clientWidth - 1;
    setCanScrollPrev(scroller.scrollLeft > 0);
    setCanScrollNext(scroller.scrollLeft < maxScrollLeft);
  }, []);

  useEffect(() => {
    updateScrollState();
    const scroller = scrollerRef.current;
    if (!scroller || typeof ResizeObserver === 'undefined') return;
    // Track the scroller itself: the card can resize without the window
    // (personalization panel, grid layout).
    const observer = new ResizeObserver(updateScrollState);
    observer.observe(scroller);
    return () => observer.disconnect();
  }, [books, updateScrollState]);

  const handleScrollBy = (direction: 1 | -1) => {
    const scroller = scrollerRef.current;
    scroller?.scrollBy({
      left: direction * scroller.clientWidth,
      behavior: 'smooth',
    });
  };

  if (books.length === 0) return null;

  return (
    <section className="book-loans__selection">
      <Flex
        align="center"
        justify="between"
        gap="8"
        className="book-loans__selection-header"
      >
        <div className="book-loans__heading">
          {t('homepage.book-loans.selection.title')}
        </div>
        <Flex align="center" gap="4">
          <Button
            aria-label={t('homepage.book-loans.selection.previous')}
            color="tertiary"
            variant="ghost"
            leftIcon={<IconRafterLeft />}
            disabled={!canScrollPrev}
            data-testid="book-loans-button-previous"
            onClick={() => handleScrollBy(-1)}
          />
          <Button
            aria-label={t('homepage.book-loans.selection.next')}
            color="tertiary"
            variant="ghost"
            leftIcon={<IconRafterRight />}
            disabled={!canScrollNext}
            data-testid="book-loans-button-next"
            onClick={() => handleScrollBy(1)}
          />
        </Flex>
      </Flex>

      <ul
        ref={scrollerRef}
        className="book-loans__selection-scroller"
        onScroll={updateScrollState}
      >
        {books.map((book, index) => (
          <li key={book.id} className="book-loans__selection-item">
            <BookCard book={book} index={index} />
          </li>
        ))}
      </ul>
    </section>
  );
};

BookLoansSelection.displayName = 'BookLoansSelection';

export default BookLoansSelection;

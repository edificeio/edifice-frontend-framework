import { useTranslation } from 'react-i18next';

import { IconLibrary } from '../../../icons/components';
import { BookLoansChild } from './models';

export interface BookLoansChildrenProps {
  /** Number of books borrowed by each child of the user. */
  childrenLoans: BookLoansChild[];
}

/**
 * "Prêts de mes enfants" section of the book loans widget, displayed to a
 * relative: the number of books borrowed by each child and how many are
 * overdue, never the books themselves. Children who borrowed no book are not
 * listed.
 */
const BookLoansChildren = ({ childrenLoans }: BookLoansChildrenProps) => {
  const { t } = useTranslation();

  const borrowers = childrenLoans.filter((child) => child.loansCount > 0);
  if (borrowers.length === 0) return null;

  return (
    <section className="book-loans__section">
      <div className="book-loans__heading">
        {t('homepage.book-loans.children.title')}
      </div>
      <ul className="book-loans__section-list">
        {borrowers.map((child) => (
          <li key={child.id} className="book-loan">
            <div
              className="book-loan__cover book-loan__cover--placeholder"
              aria-hidden="true"
            >
              <IconLibrary width={20} height={20} />
            </div>
            <div className="book-loan__infos">
              <span className="book-loan__title">{child.firstName}</span>
              <span className="book-loan__count">
                {child.loansCount > 1
                  ? t('homepage.book-loans.children.loans', {
                      number: child.loansCount,
                    })
                  : t('homepage.book-loans.children.loan', {
                      number: child.loansCount,
                    })}
              </span>
              {child.overdueCount > 0 && (
                <span className="book-loan__count book-loan__count--overdue">
                  {t('homepage.book-loans.children.overdue', {
                    number: child.overdueCount,
                  })}
                </span>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
};

BookLoansChildren.displayName = 'BookLoansChildren';

export default BookLoansChildren;

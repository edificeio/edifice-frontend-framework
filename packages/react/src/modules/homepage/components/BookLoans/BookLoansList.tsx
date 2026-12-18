import clsx from 'clsx';
import { useTranslation } from 'react-i18next';

import { useDate } from '../../../../hooks';
import { IconLibrary } from '../../../icons/components';
import { BookLoansItem } from './models';

export interface BookLoansListProps {
  /** Books currently borrowed by the user. */
  loans: BookLoansItem[];
}

/**
 * "Mes prêts" section of the book loans widget: the books borrowed by the user
 * with their return due date. Overdue loans are highlighted.
 */
const BookLoansList = ({ loans }: BookLoansListProps) => {
  const { t } = useTranslation();
  const { formatDate, dateIsSameOrAfter } = useDate();

  if (loans.length === 0) return null;

  return (
    <section className="book-loans__section">
      <div className="book-loans__heading">
        {t('homepage.book-loans.loans.title')}
      </div>
      <ul className="book-loans__section-list">
        {loans.map((loan) => {
          // formatDate returns '' for an unparsable date; null is checked
          // first because formatDate would format it as today.
          const dueDate = loan.dueDate ? formatDate(loan.dueDate, 'DD/MM') : '';
          // Compared by local day: a book due today is not overdue yet.
          const isOverdue =
            loan.overdue ??
            (!!loan.dueDate &&
              !!dueDate &&
              !dateIsSameOrAfter(loan.dueDate, new Date()));

          return (
            <li key={loan.id} className="book-loan">
              {loan.cover ? (
                <img
                  src={loan.cover}
                  alt=""
                  width={40}
                  height={40}
                  loading="lazy"
                  className="book-loan__cover"
                />
              ) : (
                <div
                  className="book-loan__cover book-loan__cover--placeholder"
                  aria-hidden="true"
                >
                  <IconLibrary width={20} height={20} />
                </div>
              )}
              <div className="book-loan__infos">
                <span className="book-loan__title">{loan.title}</span>
                {dueDate && (
                  <span
                    className={clsx('book-loan__due', {
                      'book-loan__due--overdue': isOverdue,
                    })}
                  >
                    {t('homepage.book-loans.loans.due-date', { date: dueDate })}
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
};

BookLoansList.displayName = 'BookLoansList';

export default BookLoansList;

import clsx from 'clsx';
import { useTranslation } from 'react-i18next';

import { useDate } from '../../../../hooks';
import { IconLibrary } from '../../../icons/components';
import { BookLoan } from './models';

export interface BookLoansListProps {
  /** Books currently borrowed by the user. */
  loans: BookLoan[];
}

/**
 * "Mes prêts" section of the book loans widget: the books borrowed by the user
 * with their return due date. Overdue loans are highlighted.
 */
const BookLoansList = ({ loans }: BookLoansListProps) => {
  const { t } = useTranslation();
  const { formatDate } = useDate();

  if (loans.length === 0) return null;

  const now = Date.now();

  return (
    <section className="book-loans-section">
      <h4 className="book-loans-section-title">
        {t('homepage.book-loans.loans.title')}
      </h4>
      <ul className="book-loans-section-list">
        {loans.map((loan) => {
          const isOverdue =
            loan.overdue ?? new Date(loan.dueDate).getTime() < now;

          return (
            <li key={loan.id} className="book-loan">
              {loan.cover ? (
                <img
                  src={loan.cover}
                  alt=""
                  width={40}
                  height={40}
                  loading="lazy"
                  className="book-loan-cover"
                />
              ) : (
                <div
                  className="book-loan-cover book-loan-cover--placeholder"
                  aria-hidden="true"
                >
                  <IconLibrary width={20} height={20} />
                </div>
              )}
              <div className="book-loan-infos">
                <span className="book-loan-title">{loan.title}</span>
                <span
                  className={clsx('book-loan-due', {
                    'book-loan-due--overdue': isOverdue,
                  })}
                >
                  {t('homepage.book-loans.loans.due-date', {
                    date: formatDate(loan.dueDate, 'DD/MM'),
                  })}
                </span>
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

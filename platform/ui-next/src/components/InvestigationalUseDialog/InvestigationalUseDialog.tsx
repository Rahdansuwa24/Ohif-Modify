import React, { useState, useEffect } from 'react';
import { Icons } from '@ohif/ui-next';
import { Button } from '../Button';
import { useTranslation } from 'react-i18next';

export enum showDialogOption {
  NeverShowDialog = 'never',
  AlwaysShowDialog = 'always',
  ShowOnceAndConfigure = 'configure',
}

const InvestigationalUseDialog = ({
  dialogConfiguration = {
    option: showDialogOption.AlwaysShowDialog,
  },
}) => {
  const { option, days } = dialogConfiguration;
  const [isHidden, setIsHidden] = useState(true);
  const { t } = useTranslation('InvestigationalUseDialog');

  useEffect(() => {
    const dialogLocalState = localStorage.getItem('investigationalUseDialog');
    const dialogSessionState = sessionStorage.getItem('investigationalUseDialog');

    switch (option) {
      case showDialogOption.NeverShowDialog:
        setIsHidden(true);
        break;
      case showDialogOption.AlwaysShowDialog:
        setIsHidden(!!dialogSessionState);
        break;
      case showDialogOption.ShowOnceAndConfigure:
        if (dialogLocalState) {
          const { expiryDate } = JSON.parse(dialogLocalState);
          const isExpired = new Date() > new Date(expiryDate);
          setIsHidden(!isExpired);
        } else {
          setIsHidden(false);
        }
        break;
      default:
        setIsHidden(true);
    }
  }, [option, days]);

  const handleConfirmAndHide = () => {
    const expiryDate = new Date();

    switch (option) {
      case showDialogOption.ShowOnceAndConfigure:
        expiryDate.setDate(expiryDate.getDate() + days);
        localStorage.setItem('investigationalUseDialog', JSON.stringify({ expiryDate }));
        break;
      case showDialogOption.AlwaysShowDialog:
        sessionStorage.setItem('investigationalUseDialog', 'hidden');
        break;
    }
    setIsHidden(true);
  };

  if (isHidden) {
    return null;
  }

  return (
    <div className="pointer-events-none fixed bottom-2 z-50 flex min-h-[86px] w-full justify-center px-3 sm:px-0">
      <div className="bg-popover border-muted pointer-events-auto flex w-full max-w-2xl flex-col gap-3 rounded-lg border-2 px-4 py-3 shadow-lg sm:w-[90%] sm:flex-row sm:items-center sm:justify-between sm:px-[22px] sm:py-[10px]">
        <div className="flex min-w-0 items-center gap-3 sm:gap-4">
          <Icons.InvestigationalUse className="h-10 w-10 shrink-0 sm:h-18 sm:w-18" />
          <div className="flex min-w-0 flex-col">
            <div className="text-foreground text-sm sm:text-[19px]">
              RSI Surabaya DICOM Viewer is{' '}
              <span className="text-highlight">{t('for investigational use only')}</span>
            </div>
            <div className="text-muted-foreground text-xs sm:text-[13px]">
              RSI Surabaya Medical Imaging Viewer
            </div>
          </div>
        </div>
        <Button
          onClick={handleConfirmAndHide}
          dataCY="confirm-and-hide-button"
          className="shrink-0 self-end sm:self-auto"
        >
          {t('Confirm and hide')}
        </Button>
      </div>
    </div>
  );
};



export default InvestigationalUseDialog;

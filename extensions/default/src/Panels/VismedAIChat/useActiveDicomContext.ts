import { useSyncExternalStore } from 'react';
import { DicomMetadataStore, utils } from '@ohif/core';
import type { ServicesManager } from '@ohif/core';
import type { DicomContextSummary } from './types';

function dicomText(value: unknown): string {
  if (typeof value === 'string' || typeof value === 'number') {
    return String(value).trim();
  }
  return '';
}

function firstText(...values: unknown[]): string {
  return values.map(dicomText).find(Boolean) ?? '';
}

function patientName(value: unknown): string {
  const name: unknown = Array.isArray(value) ? value[0] : value;
  const alphabetic =
    name && typeof name === 'object' && 'Alphabetic' in name ? name.Alphabetic : name;
  return utils.formatPN(dicomText(alphabetic)) || '—';
}

export function readActiveDicomContext(
  servicesManager?: ServicesManager
): DicomContextSummary | null {
  const grid = servicesManager?.services.viewportGridService;
  const displaySets = servicesManager?.services.displaySetService;
  // The viewport provider registers getState after mounting.
  if (!grid || !displaySets || !('_getState' in grid.serviceImplementation)) {
    return null;
  }

  const { activeViewportId, viewports } = grid.getState();
  const primaryUID =
    activeViewportId && viewports.get(activeViewportId)?.displaySetInstanceUIDs?.[0];
  const displaySet = primaryUID ? displaySets.getDisplaySetByUID(primaryUID) : undefined;
  const displayInstance = displaySet?.instance ?? displaySet?.instances?.[0];
  const StudyInstanceUID = firstText(
    displaySet?.StudyInstanceUID,
    displayInstance?.StudyInstanceUID
  );
  const SeriesInstanceUID = firstText(
    displaySet?.SeriesInstanceUID,
    displayInstance?.SeriesInstanceUID
  );
  if (!displaySet || !StudyInstanceUID || !SeriesInstanceUID) {
    return null;
  }

  const study = DicomMetadataStore.getStudy(StudyInstanceUID);
  const series = DicomMetadataStore.getSeries(StudyInstanceUID, SeriesInstanceUID);
  const instance = displayInstance ?? series?.instances?.[0];
  const modality = firstText(displaySet.Modality, series?.Modality, instance?.Modality);
  const seriesNumber = firstText(
    displaySet.SeriesNumber,
    series?.SeriesNumber,
    instance?.SeriesNumber
  );
  const seriesDescription = firstText(
    displaySet.SeriesDescription,
    series?.SeriesDescription,
    instance?.SeriesDescription
  );
  const sliceThickness = dicomText(instance?.SliceThickness);
  const rows = dicomText(instance?.Rows);
  const columns = dicomText(instance?.Columns);
  const modalities = study?.ModalitiesInStudy ?? instance?.ModalitiesInStudy;
  const studyModality = Array.isArray(modalities)
    ? modalities.map(dicomText).filter(Boolean).join(', ')
    : dicomText(modalities);
  const demographics = [
    instance?.PatientSex ?? study?.PatientSex,
    instance?.PatientAge ?? study?.PatientAge,
  ]
    .map(dicomText)
    .filter(Boolean)
    .join(' · ');
  const studyDate = firstText(study?.StudyDate, instance?.StudyDate);

  return {
    StudyInstanceUID,
    SeriesInstanceUID,
    seriesLabel: seriesDescription || (seriesNumber ? `Series ${seriesNumber}` : 'DICOM series'),
    seriesDescription: seriesDescription || '—',
    modality,
    seriesNumber: seriesNumber || '—',
    instanceCount:
      series?.instances?.length || displaySet.instances?.length || (instance ? 1 : null),
    sliceThickness: sliceThickness ? `${sliceThickness} mm` : '—',
    resolution: rows && columns ? `${columns} × ${rows}` : '—',
    patient: {
      name: patientName(instance?.PatientName ?? study?.PatientName),
      id: firstText(instance?.PatientID, study?.PatientID) || '—',
      sexAge: demographics || '—',
    },
    study: {
      description: firstText(study?.StudyDescription, instance?.StudyDescription) || '—',
      date: (studyDate && (utils.formatDate(studyDate) || studyDate)) || '—',
      accession: firstText(study?.AccessionNumber, instance?.AccessionNumber) || '—',
      modality: studyModality || modality || '—',
    },
  };
}

export function useActiveDicomContext(
  servicesManager?: ServicesManager
): DicomContextSummary | null {
  const subscribe = (notify: () => void) => {
    const grid = servicesManager?.services.viewportGridService;
    const displaySets = servicesManager?.services.displaySetService;
    if (!grid || !displaySets) {
      return () => {};
    }

    const subscriptions = [
      grid.subscribe(grid.EVENTS.ACTIVE_VIEWPORT_ID_CHANGED, notify),
      grid.subscribe(grid.EVENTS.GRID_STATE_CHANGED, notify),
      grid.subscribe(grid.EVENTS.VIEWPORTS_READY, notify),
      displaySets.subscribe(displaySets.EVENTS.DISPLAY_SETS_ADDED, notify),
      displaySets.subscribe(displaySets.EVENTS.DISPLAY_SETS_CHANGED, notify),
      displaySets.subscribe(displaySets.EVENTS.DISPLAY_SET_SERIES_METADATA_INVALIDATED, notify),
      DicomMetadataStore.subscribe(DicomMetadataStore.EVENTS.INSTANCES_ADDED, notify),
      DicomMetadataStore.subscribe(DicomMetadataStore.EVENTS.SERIES_ADDED, notify),
      DicomMetadataStore.subscribe(DicomMetadataStore.EVENTS.SERIES_UPDATED, notify),
    ];
    return () => subscriptions.forEach(({ unsubscribe }) => unsubscribe());
  };

  // The services mutate their metadata in place. A string snapshot is stable
  // across reads until a field displayed by the panel actually changes.
  const snapshot = useSyncExternalStore(
    subscribe,
    () => JSON.stringify(readActiveDicomContext(servicesManager)),
    () => 'null'
  );

  return JSON.parse(snapshot) as DicomContextSummary | null;
}

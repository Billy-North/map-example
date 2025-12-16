import './App.css'
import { useState, useCallback } from 'react';
import { DeckGL } from '@deck.gl/react';
import Map from 'react-map-gl/maplibre';
import 'maplibre-gl/dist/maplibre-gl.css';


import {
  EditableGeoJsonLayer,
  DrawPolygonMode,
  TranslateMode
} from '@deck.gl-community/editable-layers';

import React from 'react';
import {
  DrawLineStringMode,
} from '@deck.gl-community/editable-layers';
import StaticMap from "react-map-gl"

const INITIAL_VIEW_STATE = {
  longitude: -122.41669,
  latitude: 37.7853,
  zoom: 13,
  pitch: 0,
  bearing: 0
};

type AppMode = 'draw' | 'select' | 'translate';

export function GeometryEditor() {
  const [features, setFeatures] = React.useState({
    type: 'FeatureCollection',
    features: []
  });

  const [selectedFeatureIndexes, setSelectedFeatureIndexes] = React.useState<number[]>([]);
  const [appMode, setAppMode] = React.useState<AppMode>('draw');

  const getDeckMode = () => {
    if (appMode === 'draw') return DrawPolygonMode;
    if (appMode === 'translate' || appMode === 'select') return TranslateMode;
    return DrawPolygonMode;
  };

  const layer = new EditableGeoJsonLayer({
    id: 'editable-geojson',
    data: features,
    mode: getDeckMode(),
    selectedFeatureIndexes,
    pickable: true,

    onClick: (info) => {
      // Only handle selection if in select mode
      if (appMode === 'draw') return;

      if (info.index !== -1) {
        setSelectedFeatureIndexes([info.index]);
        setAppMode('translate'); // clicked → allow moving
      } else {
        setSelectedFeatureIndexes([]);
        setAppMode('select'); // clicked empty space → deselect
      }
    },

    onEdit: ({ updatedData, editType }) => {
      setFeatures(updatedData);

      if (editType === 'addFeature') {
        const newIndex = updatedData.features.length - 1;
        setSelectedFeatureIndexes([newIndex]);
        setAppMode('translate');
      }
    },

    getFillColor: (feature, { index }) => {
      if (selectedFeatureIndexes.includes(index)) {
        return appMode === 'translate' ? [255, 200, 0, 180] : [0, 255, 100, 180];
      }
      return [0, 120, 255, 120];
    },

    getLineColor: (feature, { index }) => {
      if (selectedFeatureIndexes.includes(index)) {
        return appMode === 'translate' ? [255, 150, 0, 255] : [0, 200, 50, 255];
      }
      return [0, 0, 0, 200];
    },

    lineWidthMinPixels: 2
  });

  // Delete selected features
  const deleteSelected = () => {
    if (selectedFeatureIndexes.length === 0) return;

    const newFeatures = features.features.filter(
      (_, i) => !selectedFeatureIndexes.includes(i)
    );

    setFeatures({
      ...features,
      features: newFeatures
    });

    setSelectedFeatureIndexes([]);
    setAppMode('select');
  };

  return (
    <>
      <DeckGL
        initialViewState={INITIAL_VIEW_STATE}
        controller={{ doubleClickZoom: false }}
        layers={[layer]}
        getCursor={layer.getCursor.bind(layer)}
      >
        <Map mapStyle="https://basemaps.cartocdn.com/gl/positron-gl-style/style.json" />
      </DeckGL>

      <div style={{ position: 'absolute', top: 10, left: 10 }}>
        <button onClick={() => setAppMode('draw')}>Draw Polygon</button>
        <button
          onClick={() => selectedFeatureIndexes.length && setAppMode('translate')}
          disabled={selectedFeatureIndexes.length === 0}
        >
          Translate
        </button>
        <button
          onClick={() => selectedFeatureIndexes.length && setAppMode('select')}
          disabled={selectedFeatureIndexes.length === 0}
        >
          Select
        </button>
        <button
          onClick={deleteSelected}
          disabled={selectedFeatureIndexes.length === 0}
        >
          Delete
        </button>
      </div>
    </>
  );
}

export default function App() {

  return <GeometryEditor />

}

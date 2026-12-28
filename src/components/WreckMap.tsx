import { geoGraticule10, geoNaturalEarth1, geoPath } from 'd3-geo';
import { useId, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { feature, mesh } from 'topojson-client';
import type { GeometryCollection, Topology } from 'topojson-specification';
import countriesTopo from 'world-atlas/countries-110m.json';
import { computeGreatCircleKm, formatCoords, formatDepthShort } from '../data/db';
import type { Wreck } from '../types';

const W = 880;
const H = 430;

const topo = countriesTopo as unknown as Topology<{
  countries: GeometryCollection;
  land: GeometryCollection;
}>;
const worldLand = feature(topo, topo.objects.land);
const countryBorders = mesh(topo, topo.objects.countries, (a, b) => a !== b);
const graticule = geoGraticule10();

interface Props {
  wrecks: Wreck[];
  focusWreck?: Wreck;
  height?: number;
  defaultZoom?: boolean;
  showVoyageStrip?: boolean;
}

export function WreckMap({
  wrecks,
  focusWreck,
  height = 420,
  defaultZoom = Boolean(focusWreck),
  showVoyageStrip = false,
}: Props) {
  const canZoomFocus = Boolean(focusWreck);
  const canZoomCollection = !focusWreck && wrecks.length > 0 && wrecks.length < 100;
  const canZoom = canZoomFocus || canZoomCollection;

  const [zoom, setZoom] = useState(defaultZoom && canZoom);
  const uid = useId().replace(/:/g, '');
  const frameClipId = `wi-frame-${uid}`;

  const { path, project, isZoomed } = useMemo(() => {
    const projection = geoNaturalEarth1();
    let zoomed = false;

    if (zoom && focusWreck && canZoomFocus) {
      const lats = [focusWreck.origin_lat, focusWreck.wreck_lat];
      const lons = [focusWreck.origin_lon, focusWreck.wreck_lon];
      const minLon = Math.min(...lons);
      const maxLon = Math.max(...lons);
      const minLat = Math.min(...lats);
      const maxLat = Math.max(...lats);
      const lonSpan = maxLon - minLon;
      if (lonSpan < 190) {
        const latPad = Math.max(12, (maxLat - minLat) * 0.35);
        const lonPad = Math.max(16, lonSpan * 0.35);
        projection.fitExtent(
          [
            [32, 32],
            [W - 32, H - 32],
          ],
          {
            type: 'Feature',
            properties: {},
            geometry: {
              type: 'MultiPoint',
              coordinates: [
                [Math.max(-178, minLon - lonPad), Math.max(-80, minLat - latPad)],
                [Math.min(178, maxLon + lonPad), Math.min(82, maxLat + latPad)],
                [Math.max(-178, minLon - lonPad), Math.min(82, maxLat + latPad)],
                [Math.min(178, maxLon + lonPad), Math.max(-80, minLat - latPad)],
              ],
            },
          }
        );
        zoomed = true;
      } else {
        projection.fitExtent(
          [
            [8, 8],
            [W - 8, H - 8],
          ],
          { type: 'Sphere' }
        );
      }
    } else if (zoom && wrecks.length > 0 && canZoomCollection) {
      const lats = wrecks.map((w) => w.wreck_lat);
      const lons = wrecks.map((w) => w.wreck_lon);
      const minLon = Math.min(...lons);
      const maxLon = Math.max(...lons);
      const minLat = Math.min(...lats);
      const maxLat = Math.max(...lats);
      const span = maxLon - minLon;
      if (span < 190) {
        const latPad = Math.max(10, (maxLat - minLat) * 0.25);
        const lonPad = Math.max(14, span * 0.25);
        projection.fitExtent(
          [
            [28, 28],
            [W - 28, H - 28],
          ],
          {
            type: 'Feature',
            properties: {},
            geometry: {
              type: 'MultiPoint',
              coordinates: [
                [Math.max(-178, minLon - lonPad), Math.max(-80, minLat - latPad)],
                [Math.min(178, maxLon + lonPad), Math.min(82, maxLat + latPad)],
                [Math.max(-178, minLon - lonPad), Math.min(82, maxLat + latPad)],
                [Math.min(178, maxLon + lonPad), Math.max(-80, minLat - latPad)],
              ],
            },
          }
        );
        zoomed = true;
      } else {
        projection.fitExtent(
          [
            [8, 8],
            [W - 8, H - 8],
          ],
          { type: 'Sphere' }
        );
      }
    } else {
      projection.fitExtent(
        [
          [8, 8],
          [W - 8, H - 8],
        ],
        { type: 'Sphere' }
      );
    }

    return {
      path: geoPath(projection),
      project: (lon: number, lat: number) => projection([lon, lat]),
      isZoomed: zoomed,
    };
  }, [zoom, focusWreck, wrecks, canZoomFocus, canZoomCollection]);

  const landPath = path(worldLand) ?? '';
  const bordersPath = path(countryBorders) ?? '';
  const spherePath = path({ type: 'Sphere' }) ?? '';
  const graticulePath = path(graticule) ?? '';

  const voyageArcPath = focusWreck
    ? path({
        type: 'LineString',
        coordinates: [
          [focusWreck.origin_lon, focusWreck.origin_lat],
          [focusWreck.wreck_lon, focusWreck.wreck_lat],
        ],
      }) ?? ''
    : '';

  const routeKm = focusWreck
    ? computeGreatCircleKm(focusWreck.origin_lat, focusWreck.origin_lon, focusWreck.wreck_lat, focusWreck.wreck_lon)
    : 0;

  const osmUrl = focusWreck
    ? `https://www.openstreetmap.org/?mlat=${focusWreck.wreck_lat}&mlon=${focusWreck.wreck_lon}#map=7/${focusWreck.wreck_lat}/${focusWreck.wreck_lon}`
    : '';

  return (
    <div className="world-map-wrap">
      {canZoom && (
        <div className="map-toolbar">
          <button type="button" className={!zoom ? 'on' : ''} onClick={() => setZoom(false)}>
            World view
          </button>
          <button type="button" className={zoom ? 'on' : ''} onClick={() => setZoom(true)}>
            {focusWreck ? 'Focus voyage' : 'Zoom to basin'}
          </button>
          <span className="map-toolbar-meta muted">
            {focusWreck
              ? `${focusWreck.origin_name} → ${focusWreck.basin_name} (${routeKm.toLocaleString('en-US')} km)`
              : `${wrecks.length} ${wrecks.length === 1 ? 'wreck' : 'wrecks'} plotted`}
          </span>
        </div>
      )}

      <div className="map-frame">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="world-map-svg"
          style={{ maxBlockSize: `${height}px` }}
          role="img"
          aria-label={
            focusWreck
              ? `Natural Earth voyage map showing ${focusWreck.name} great-circle route from ${focusWreck.origin_name} to wreck coordinates ${formatCoords(focusWreck.wreck_lat, focusWreck.wreck_lon)}`
              : `Natural Earth world map plotting ${wrecks.length} shipwrecks`
          }
        >
          <defs>
            <clipPath id={frameClipId}>
              <rect width={W} height={H} rx={10} />
            </clipPath>
          </defs>

          <g clipPath={`url(#${frameClipId})`}>
            <rect className="map-ocean" width={W} height={H} />
            <path className="map-sphere" d={spherePath} />
            <path className="map-graticule" d={graticulePath} />
            <path className="map-land" d={landPath} />
            <path className="map-borders" d={bordersPath} />

            {/* Great-circle voyage arc */}
            {focusWreck && voyageArcPath && (
              <path className="map-voyage-arc" d={voyageArcPath} fill="none" />
            )}

            {/* Peer wreck dots */}
            <g>
              {wrecks
                .filter((w) => w.id !== focusWreck?.id)
                .map((w) => {
                  const xy = project(w.wreck_lon, w.wreck_lat);
                  if (!xy) return null;
                  if (isZoomed && (xy[0] < -16 || xy[0] > W + 16 || xy[1] < -16 || xy[1] > H + 16)) {
                    return null;
                  }
                  return (
                    <Link key={w.id} to={`/wrecks/${w.id}/`}>
                      <circle
                        className={w.unesco_or_protected ? 'map-pin-peer map-pin-protected' : 'map-pin-peer'}
                        cx={xy[0]}
                        cy={xy[1]}
                        r={isZoomed ? 5.2 : 4.2}
                      >
                        <title>{`${w.name} (${w.sank_display}) — ${w.basin_name}, ${formatDepthShort(w.depth_m)}${w.unesco_or_protected ? ' · Protected' : ''}`}</title>
                      </circle>
                    </Link>
                  );
                })}
            </g>

            {/* Focus wreck origin + wreck beacon */}
            {focusWreck && (() => {
              const orig = project(focusWreck.origin_lon, focusWreck.origin_lat);
              const wreckPt = project(focusWreck.wreck_lon, focusWreck.wreck_lat);
              return (
                <>
                  {orig && (
                    <g transform={`translate(${orig[0]},${orig[1]})`}>
                      <circle className="map-origin-dot" r={6} />
                      <title>{`Departure origin: ${focusWreck.origin_name}`}</title>
                    </g>
                  )}
                  {wreckPt && (
                    <g transform={`translate(${wreckPt[0]},${wreckPt[1]})`}>
                      <circle className="map-pin-halo" r={16} />
                      <circle className="map-pin-ring" r={9.5} />
                      <circle className="map-pin-active" r={5.6}>
                        <title>{`Wreck site: ${focusWreck.name} (${formatDepthShort(focusWreck.depth_m)})`}</title>
                      </circle>
                    </g>
                  )}
                </>
              );
            })()}
          </g>
        </svg>
      </div>

      {showVoyageStrip && focusWreck && (
        <ul className="map-locality-list">
          <li>
            <span className="map-dot-origin" aria-hidden="true" />
            <strong>Origin: {focusWreck.origin_name}</strong>
            <span className="muted"> &rarr; Intended destination: {focusWreck.destination_name}</span>
          </li>
          <li>
            <span className="map-dot" aria-hidden="true" />
            <strong>Wreck: {focusWreck.name}</strong>
            <span className="muted">
              {' '}
              &middot; {focusWreck.basin_name} &middot; {formatDepthShort(focusWreck.depth_m)}
            </span>
            <span className="map-site-tag">{formatCoords(focusWreck.wreck_lat, focusWreck.wreck_lon)}</span>
            <p className="muted map-locality-note">
              <span>Great-circle span ~{routeKm.toLocaleString('en-US')} km</span>
              <span> &middot; Lost {focusWreck.sank_display}</span>
              <span> &middot; </span>
              <a href={osmUrl} target="_blank" rel="noreferrer">
                OpenStreetMap &nearr;
              </a>
            </p>
          </li>
        </ul>
      )}
    </div>
  );
}

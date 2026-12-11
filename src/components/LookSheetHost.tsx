import React from 'react';
import { LOOKS } from '../data';
import { actions, useStore } from '../store';
import { LookSheet } from './LookSheet';

export function LookSheetHost() {
  const id = useStore((s) => s.lookSheet);
  const [last, setLast] = React.useState(LOOKS[0]);
  React.useEffect(() => {
    const l = LOOKS.find((x) => x.id === id);
    if (l) setLast(l);
  }, [id]);
  return <LookSheet look={last} open={!!id} onClose={() => actions.openLook(null)} />;
}

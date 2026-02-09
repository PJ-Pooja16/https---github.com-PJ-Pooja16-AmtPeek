import EventEmitter from 'eventemitter3';
import type { FirestorePermissionError } from './errors';

type ErrorEvents = {
  'permission-error': (error: FirestorePermissionError) => void;
};

// We use a generic EventEmitter, but type it for our specific events.
export const errorEmitter = new EventEmitter<ErrorEvents>();

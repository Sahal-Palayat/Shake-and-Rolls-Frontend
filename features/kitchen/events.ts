/** Mirror of backend/src/realtime/realtime.events.ts (wire contract). Change both together. */
export const ServerEvent = {
  OrderCreated: 'order:created',
  OrderStatusChanged: 'order:status_changed',
  AuthExpired: 'auth:expired',
  /** Live rider position for one order (customer tracking page). Payload: RiderLocationEvent. */
  RiderLocation: 'order:rider_location',
} as const;

export const ClientEvent = {
  JoinOrder: 'order:join',
  LeaveOrder: 'order:leave',
  /** Rider app -> server every 5-10 s during a delivery. Payload: RiderLocationInput. Acked. */
  RiderLocation: 'rider:location',
} as const;

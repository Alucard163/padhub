export class Room {
  constructor(
    public readonly id: string,
    public readonly externalId: string,
    public readonly studioId: string,
    public readonly name: string,
  ) {}
}

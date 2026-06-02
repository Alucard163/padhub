export class Studio {
  constructor(
    public readonly id: string,
    public readonly externalId: string,
    public readonly name: string,
    public readonly address: string | null,
    public readonly city: string | null,
    public readonly mainPhotoUrl: string | null,
  ) {}
}

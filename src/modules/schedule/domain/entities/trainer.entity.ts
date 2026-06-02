export class Trainer {
  constructor(
    public readonly id: string,
    public readonly externalId: string,
    public readonly firstName: string,
    public readonly lastName: string,
    public readonly photoUrl: string | null,
    public readonly gradeName: string | null,
    public readonly bio: string | null,
  ) {}
}

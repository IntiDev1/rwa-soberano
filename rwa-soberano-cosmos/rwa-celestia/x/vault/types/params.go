package types

// DefaultOwner represents the Owner default value.
// TODO: Determine the default value.
var DefaultOwner string = "owner"

// NewParams creates a new Params instance.
func NewParams(
	owner string,
) Params {
	return Params{
		Owner: owner,
	}
}

// DefaultParams returns a default set of parameters.
func DefaultParams() Params {
	return NewParams(
		DefaultOwner,
	)
}

// Validate validates the set of params.
func (p Params) Validate() error {
	if err := validateOwner(p.Owner); err != nil {
		return err
	}

	return nil
}

// validateOwner validates the Owner parameter.
func validateOwner(v string) error {
	// TODO implement validation
	return nil
}

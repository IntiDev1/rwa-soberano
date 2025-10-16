package types

// DefaultMinter represents the Minter default value.
// TODO: Determine the default value.
var DefaultMinter string = "minter"

// NewParams creates a new Params instance.
func NewParams(
	minter string,
) Params {
	return Params{
		Minter: minter,
	}
}

// DefaultParams returns a default set of parameters.
func DefaultParams() Params {
	return NewParams(
		DefaultMinter,
	)
}

// Validate validates the set of params.
func (p Params) Validate() error {
	if err := validateMinter(p.Minter); err != nil {
		return err
	}

	return nil
}

// validateMinter validates the Minter parameter.
func validateMinter(v string) error {
	// TODO implement validation
	return nil
}

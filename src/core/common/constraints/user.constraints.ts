export const userPasswordConstraints = {
  minLength: 6,
  maxLength: 20,
  pattern:
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[A-Za-z\d!"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~]{6,20}$/,
};

export const userNameConstraints = {
  minLength: 3,
  maxLength: 30,
  pattern: /^[a-zA-Z0-9_-]*$/,
};

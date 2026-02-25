const React = require('react');
const MockComponent = React.forwardRef(() => null);
MockComponent.displayName = 'MockRNComponent';
module.exports = {
  Pressable: MockComponent,
  TouchableOpacity: MockComponent,
  TouchableHighlight: MockComponent,
  Button: MockComponent,
};

import React from 'react';
import { BrowserRouter as Router, Route, Switch } from 'react-router-dom';
import ChatWindow from './components/ChatWindow';
import Sidebar from './components/Sidebar';
import './styles/globals.css';
import './styles/components.css';

function App() {
  return (
    <Router>
      <div className="app-container">
        <Sidebar />
        <Switch>
          <Route path="/" exact component={ChatWindow} />
          {/* Additional routes can be added here */}
        </Switch>
      </div>
    </Router>
  );
}

export default App;
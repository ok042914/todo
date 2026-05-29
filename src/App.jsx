import { useState, useEffect } from 'react';

function App() {
  // --- States ---
  const [todos, setTodos] = useState(() => {
    try {
      const savedTodos = localStorage.getItem('todos');
      return savedTodos ? JSON.parse(savedTodos) : [
        { id: 1, text: '👋 Todoアプリを使ってみる', completed: false },
        { id: 2, text: '✨ ダークモードに切り替えてみる', completed: false },
        { id: 3, text: '🚀 Vercelへのデプロイを完了する', completed: false }
      ];
    } catch {
      return [];
    }
  });

  const [inputText, setInputText] = useState('');
  const [filter, setFilter] = useState('all'); // 'all' | 'active' | 'completed'
  const [error, setError] = useState('');
  
  const [theme, setTheme] = useState(() => {
    try {
      const savedTheme = localStorage.getItem('theme');
      if (savedTheme) return savedTheme;
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  // --- Effects ---
  // Apply theme to document
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('theme', theme);
    } catch (e) {
      console.error('Failed to save theme to localStorage', e);
    }
  }, [theme]);

  // Sync todos with localStorage
  useEffect(() => {
    try {
      localStorage.setItem('todos', JSON.stringify(todos));
    } catch (e) {
      console.error('Failed to save todos to localStorage', e);
    }
  }, [todos]);

  // --- Actions ---
  const handleThemeToggle = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const handleAddTodo = (e) => {
    e.preventDefault();
    const trimmedText = inputText.trim();

    if (!trimmedText) {
      setError('タスク名を入力してください。');
      return;
    }

    if (trimmedText.length > 100) {
      setError('タスク名は100文字以内で入力してください。');
      return;
    }

    const newTodo = {
      id: Date.now(),
      text: trimmedText,
      completed: false
    };

    setTodos(prev => [newTodo, ...prev]);
    setInputText('');
    setError('');
  };

  const handleToggleTodo = (id) => {
    setTodos(prev => prev.map(todo => 
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    ));
  };

  const handleDeleteTodo = (id) => {
    setTodos(prev => prev.filter(todo => todo.id !== id));
  };

  // --- Computations ---
  const activeCount = todos.filter(t => !t.completed).length;
  const completedCount = todos.filter(t => t.completed).length;
  const totalCount = todos.length;

  const filteredTodos = todos.filter(todo => {
    if (filter === 'active') return !todo.completed;
    if (filter === 'completed') return todo.completed;
    return true; // 'all'
  });

  const completionPercentage = totalCount > 0 
    ? Math.round((completedCount / totalCount) * 100) 
    : 0;

  return (
    <main className="app-container">
      {/* Header */}
      <header className="app-header">
        <div className="app-title-group">
          <h1>My Tasks</h1>
          <p className="app-subtitle">シンプルでモダンなタスク管理</p>
        </div>
        <button 
          onClick={handleThemeToggle} 
          className="theme-btn" 
          aria-label={theme === 'light' ? 'ダークモードに切り替え' : 'ライトモードに切り替え'}
          title={theme === 'light' ? 'ダークモードに切り替え' : 'ライトモードに切り替え'}
        >
          {theme === 'light' ? (
            // Moon icon for dark mode switcher
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
            </svg>
          ) : (
            // Sun icon for light mode switcher
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m12.728 0l-.707-.707M6.343 6.364l-.707-.707M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          )}
        </button>
      </header>

      {/* Progress Section */}
      <section className="progress-container" aria-label="タスクの完了進捗">
        <div className="progress-header">
          <span>進捗状況</span>
          <span>{completionPercentage}% 完了 ({completedCount}/{totalCount})</span>
        </div>
        <div className="progress-bar-bg">
          <div 
            className="progress-bar-fill" 
            style={{ width: `${completionPercentage}%` }}
            role="progressbar"
            aria-valuenow={completionPercentage}
            aria-valuemin="0"
            aria-valuemax="100"
          ></div>
        </div>
      </section>

      {/* Add Todo Form */}
      <form onSubmit={handleAddTodo} className="todo-form">
        <div className="input-group">
          <input
            type="text"
            className="todo-input"
            placeholder="新しいタスクを追加..."
            value={inputText}
            onChange={(e) => {
              setInputText(e.target.value);
              if (error) setError('');
            }}
            maxLength={100}
            aria-label="新しいタスク名"
            aria-invalid={!!error}
            aria-describedby={error ? "input-error-msg" : undefined}
          />
          <button type="submit" className="add-btn" aria-label="タスクを追加">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" width="20" height="20" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            <span>追加</span>
          </button>
        </div>
        {error && (
          <span id="input-error-msg" className="error-msg" role="alert">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" width="16" height="16" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            {error}
          </span>
        )}
      </form>

      {/* Filter Tabs */}
      <nav className="filter-tabs" aria-label="タスクのフィルタ切り替え">
        <button
          onClick={() => setFilter('all')}
          className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
          aria-pressed={filter === 'all'}
        >
          すべて <span className="count-badge">{totalCount}</span>
        </button>
        <button
          onClick={() => setFilter('active')}
          className={`filter-btn ${filter === 'active' ? 'active' : ''}`}
          aria-pressed={filter === 'active'}
        >
          未完了 <span className="count-badge">{activeCount}</span>
        </button>
        <button
          onClick={() => setFilter('completed')}
          className={`filter-btn ${filter === 'completed' ? 'active' : ''}`}
          aria-pressed={filter === 'completed'}
        >
          完了済み <span className="count-badge">{completedCount}</span>
        </button>
      </nav>

      {/* Todo List */}
      <section className="todo-list-container">
        {filteredTodos.length === 0 ? (
          <div className="empty-state">
            <svg className="empty-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            <p>
              {filter === 'all' && 'タスクはありません。新しく追加しましょう！'}
              {filter === 'active' && '未完了のタスクはありません。'}
              {filter === 'completed' && '完了したタスクはありません。'}
            </p>
          </div>
        ) : (
          <ul className="todo-list" aria-label="Todoリスト">
            {filteredTodos.map((todo) => (
              <li 
                key={todo.id} 
                className={`todo-item ${todo.completed ? 'completed' : ''}`}
              >
                <div className="todo-content-wrapper">
                  <div className="custom-checkbox-wrapper">
                    <input
                      type="checkbox"
                      id={`todo-check-${todo.id}`}
                      checked={todo.completed}
                      onChange={() => handleToggleTodo(todo.id)}
                      className="visually-hidden"
                    />
                    <label 
                      htmlFor={`todo-check-${todo.id}`} 
                      className="custom-checkbox"
                      aria-label={`${todo.text}を完了にする`}
                    >
                      <svg className="check-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                      </svg>
                    </label>
                  </div>
                  <span 
                    onClick={() => handleToggleTodo(todo.id)}
                    className="todo-text"
                  >
                    {todo.text}
                  </span>
                </div>
                <button
                  onClick={() => handleDeleteTodo(todo.id)}
                  className="delete-btn"
                  aria-label={`タスク「${todo.text}」を削除`}
                  title="タスクを削除"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

export default App;

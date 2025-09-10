'use client'

import React, { useEffect, useRef, useState } from 'react'
import { Plus, ExternalLink, X, Menu, GripVertical, Trash2, ChevronLeft, ChevronRight } from 'lucide-react'
import CodeBlock from './CodeBlock'
import { database } from '../lib/database'

export default function DSATracker() {
  const [tasks, setTasks] = useState([])

  const [editingCell, setEditingCell] = useState(null)
  const [dropdownOpen, setDropdownOpen] = useState(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [draggedTask, setDraggedTask] = useState(null)
  const [currentApproachIndex, setCurrentApproachIndex] = useState({})
  const dropdownRef = useRef(null)

  const [approachEditor, setApproachEditor] = useState({ open: false, taskId: null, approachId: null, title: '', code: '', language: 'python' })

  const [customOptions, setCustomOptions] = useState({
    patterns: ['Array', 'Two Pointers', 'Binary Search', 'Sliding Window', 'Linked List', 'Tree', 'Graph', 'Dynamic Programming', 'Backtracking', 'Greedy', 'Stack', 'Queue', 'Heap', 'Trie', 'Union Find', 'Bit Manipulation', 'Math', 'String', 'Hash Table', 'Sorting'],
    difficulties: ['Easy', 'Medium', 'Hard'],
    statuses: ['Not started', 'Done', 'Revise', 'Skipped']
  })

  const languages = ['python', 'javascript', 'java', 'cpp']

  const codeSnippets = {
    Array: `# Array pattern
def two_sum(nums, target):
    seen = {}
    for i, num in enumerate(nums):
        complement = target - num
        if complement in seen:
            return [seen[complement], i]
        seen[num] = i`,
    Tree: `# Tree traversal
def inorder(root):
    if not root:
        return []
    return inorder(root.left) + [root.val] + inorder(root.right)`,
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'Done': return 'bg-green-600'
      case 'Revise': return 'bg-blue-600'
      case 'Skipped': return 'bg-red-600'
      default: return 'bg-gray-600'
    }
  }

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'Easy': return 'bg-green-700'
      case 'Medium': return 'bg-yellow-700'
      case 'Hard': return 'bg-red-700'
      default: return 'bg-gray-700'
    }
  }

  const getPatternColor = (pattern) => {
    const colors = [
      'bg-indigo-600', 'bg-sky-600', 'bg-emerald-600', 'bg-fuchsia-600', 
      'bg-amber-600', 'bg-violet-600', 'bg-rose-600', 'bg-cyan-600',
      'bg-lime-600', 'bg-pink-600', 'bg-teal-600', 'bg-orange-600',
      'bg-purple-600', 'bg-red-600', 'bg-blue-600', 'bg-green-600',
      'bg-yellow-600', 'bg-gray-600', 'bg-slate-600', 'bg-zinc-600'
    ]
    const index = customOptions.patterns.indexOf(pattern)
    return index >= 0 ? colors[index % colors.length] : 'bg-gray-600'
  }

  const handleCellEdit = (taskId, field, value) => {
    setTasks(prev => prev.map(task => task.id === taskId ? { ...task, [field]: value } : task))
  }

  const handleSaveAndCloseEdit = (taskId, field, value) => {
    handleCellEdit(taskId, field, value)
    setEditingCell(null)
    setDropdownOpen(null)
  }

  const handleAddOption = (fieldKey, newOption, taskId = null) => {
    if (!newOption || !newOption.trim()) return
    setCustomOptions(prev => {
      if (prev[fieldKey].includes(newOption)) return prev
      return { ...prev, [fieldKey]: [...prev[fieldKey], newOption] }
    })
    if (taskId) {
      const field = fieldKey === 'statuses' ? 'status' : fieldKey === 'difficulties' ? 'difficulty' : 'pattern'
      handleSaveAndCloseEdit(taskId, field, newOption)
    }
  }

  const handleRemoveOption = (fieldKey, option) => {
    setCustomOptions(prev => ({
      ...prev,
      [fieldKey]: prev[fieldKey].filter(item => item !== option)
    }))
    setDropdownOpen(null)
  }

  const sortTasks = (sortBy) => {
    setTasks(prev => [...prev].sort((a, b) => {
      if (sortBy === 'status') return a.status.localeCompare(b.status)
      if (sortBy === 'pattern') return a.pattern.localeCompare(b.pattern)
      if (sortBy === 'difficulty') {
        const order = { 'Easy': 1, 'Medium': 2, 'Hard': 3 }
        return order[a.difficulty] - order[b.difficulty]
      }
      return 0
    }))
    setMenuOpen(false)
  }

  const addNewTask = () => {
    const newTask = {
      id: Date.now(),
      name: '',
      url: '',
      difficulty: 'Easy',
      pattern: 'Array',
      status: 'Not started',
      approaches: []
    }
    setTasks(prev => [...prev, newTask])
  }

  const addNewApproach = (taskId) => {
    setApproachEditor({ open: true, taskId, approachId: null, title: '', code: '', language: 'python' })
  }

  const editApproach = (taskId, approach) => {
    setApproachEditor({ open: true, taskId, approachId: approach.id, title: approach.title, code: approach.code, language: 'python' })
  }

  const saveApproach = () => {
    if (!approachEditor.taskId) return
    
    setTasks(prev => prev.map(task => {
      if (task.id === approachEditor.taskId) {
        if (approachEditor.approachId) {
          return {
            ...task,
            approaches: task.approaches.map(app => 
              app.id === approachEditor.approachId 
                ? { ...app, title: approachEditor.title, code: approachEditor.code }
                : app
            )
          }
        } else {
          return {
            ...task,
            approaches: [...task.approaches, {
              id: Date.now(),
              title: approachEditor.title,
              code: approachEditor.code
            }]
          }
        }
      }
      return task
    }))
    
    closeApproachEditor()
  }

  const deleteApproach = (taskId, approachId) => {
    setTasks(prev => prev.map(task => 
      task.id === taskId 
        ? { ...task, approaches: task.approaches.filter(app => app.id !== approachId) }
        : task
    ))
    setCurrentApproachIndex(prev => ({ ...prev, [taskId]: 0 }))
  }

  const nextApproach = (taskId, totalApproaches) => {
    setCurrentApproachIndex(prev => ({
      ...prev,
      [taskId]: ((prev[taskId] || 0) + 1) % totalApproaches
    }))
  }

  const prevApproach = (taskId, totalApproaches) => {
    setCurrentApproachIndex(prev => ({
      ...prev,
      [taskId]: ((prev[taskId] || 0) - 1 + totalApproaches) % totalApproaches
    }))
  }

  const handleDragStart = (e, task) => {
    setDraggedTask(task)
    e.dataTransfer.effectAllowed = 'move'
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }

  const handleDrop = (e, targetTask) => {
    e.preventDefault()
    if (!draggedTask || draggedTask.id === targetTask.id) return

    const draggedIndex = tasks.findIndex(t => t.id === draggedTask.id)
    const targetIndex = tasks.findIndex(t => t.id === targetTask.id)
    
    const newTasks = [...tasks]
    newTasks.splice(draggedIndex, 1)
    newTasks.splice(targetIndex, 0, draggedTask)
    
    setTasks(newTasks)
    setDraggedTask(null)
  }

  const DropdownSelect = ({ options, fieldKey, field, taskId, position }) => {
    const [newOption, setNewOption] = useState('')
    const onPick = (option) => {
      handleSaveAndCloseEdit(taskId, field, option)
    }

    return (
      <div
        ref={dropdownRef}
        className="fixed bg-gray-950 border border-gray-800 rounded-md shadow-2xl min-w-[220px] z-[9999] text-sm"
        style={{ top: position?.top || 0, left: position?.left || 0, transform: 'translateY(8px)' }}
      >
        <div className="p-2 text-xs text-gray-500 border-b border-gray-800">Select an option or create one</div>
        <div className="max-h-56 overflow-y-auto">
          {options.map(option => (
            <div
              key={option}
              className="px-3 py-2 hover:bg-gray-800 cursor-pointer flex items-center gap-3 group"
            >
              <div className={`w-2 h-2 rounded-full ${field === 'difficulty' ? getDifficultyColor(option) : field === 'pattern' ? getPatternColor(option) : getStatusColor(option)}`}></div>
              <div className="flex-1 text-white truncate" onClick={() => onPick(option)}>{option}</div>
              {field === 'pattern' && (
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    handleRemoveOption(fieldKey, option)
                  }}
                  className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-300"
                >
                  <Trash2 size={12} />
                </button>
              )}
            </div>
          ))}
        </div>
        <div className="p-2 border-t border-gray-800 flex gap-2">
          <input
            type="text"
            placeholder="Create new option..."
            value={newOption}
            onChange={(e) => setNewOption(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && newOption.trim()) {
                handleAddOption(fieldKey, newOption.trim(), taskId)
                setNewOption('')
              }
            }}
            className="flex-1 px-2 py-1 bg-black text-white text-xs rounded border border-gray-800 outline-none"
          />
          <button
            onClick={() => {
              if (!newOption.trim()) return
              handleAddOption(fieldKey, newOption.trim(), taskId)
              setNewOption('')
            }}
            className="px-2 py-1 text-xs rounded bg-gray-800 border border-gray-700 hover:bg-gray-700 text-white"
          >Add</button>
        </div>
      </div>
    )
  }

  const handleDropdownClick = (e, dropdownId) => {
    e.stopPropagation()
    const rect = e.currentTarget.getBoundingClientRect()
    const position = { top: rect.bottom + window.scrollY, left: rect.left + window.scrollX }

    if (dropdownOpen && dropdownOpen.id === dropdownId) {
      setDropdownOpen(null)
    } else {
      setDropdownOpen({ id: dropdownId, position })
    }
  }

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!dropdownRef.current) return
      if (!dropdownRef.current.contains(e.target)) setDropdownOpen(null)
    }
    const handleEsc = (e) => { if (e.key === 'Escape') { setDropdownOpen(null); setMenuOpen(false) } }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleEsc)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEsc)
    }
  }, [dropdownRef])

  const handleUrlKeyPress = (e, taskId) => {
    if (e.key === 'Enter') setEditingCell(null)
  }

  const closeApproachEditor = () => setApproachEditor({ open: false, taskId: null, approachId: null, title: '', code: '', language: 'python' })

  const insertSnippet = () => {
    const task = tasks.find(t => t.id === approachEditor.taskId)
    const snippet = codeSnippets[task?.pattern]
    if (snippet) {
      setApproachEditor(prev => ({ ...prev, code: snippet }))
    }
  }

  // Load data on mount
  useEffect(() => {
    const savedData = database.load()
    if (savedData?.tasks) {
      setTasks(savedData.tasks)
      setCustomOptions(savedData.customOptions || customOptions)
    } else {
      // Default data if no saved data
      const defaultTasks = [
        {
          id: 1,
          name: '235. Lowest Common Ancestor of a Binary Search Tree',
          url: 'leetcode.com/problems/lowest-common-ancestor-of-a-binary-search-tree',
          difficulty: 'Medium',
          pattern: 'Tree',
          status: 'Done',
          approaches: [
            {
              id: 1,
              title: 'Iterative',
              code: `def lowestCommonAncestor(self, root, p, q):
    # Traverse from root to find LCA
    while root:
        if p.val < root.val and q.val < root.val:
            root = root.left
        elif p.val > root.val and q.val > root.val:
            root = root.right
        else:
            return root`
            }
          ]
        }
      ]
      setTasks(defaultTasks)
    }
  }, [])

  // Save data whenever tasks or options change
  useEffect(() => {
    if (tasks.length > 0) {
      database.save({ tasks, customOptions })
    }
  }, [tasks, customOptions])

  return (
    <div className="min-h-screen bg-black text-white flex">
      {/* Hamburger Menu */}
      <div className={`fixed left-0 top-0 h-full bg-gray-950 border-r border-gray-800 transition-transform z-50 ${menuOpen ? 'translate-x-0' : '-translate-x-full'}`} style={{ width: '250px' }}>
        <div className="p-4">
          <h3 className="text-lg font-semibold mb-4">Sort Options</h3>
          <div className="space-y-2">
            <button onClick={() => sortTasks('status')} className="w-full text-left px-3 py-2 rounded hover:bg-gray-800 text-sm">Sort by Status</button>
            <button onClick={() => sortTasks('pattern')} className="w-full text-left px-3 py-2 rounded hover:bg-gray-800 text-sm">Sort by Pattern</button>
            <button onClick={() => sortTasks('difficulty')} className="w-full text-left px-3 py-2 rounded hover:bg-gray-800 text-sm">Sort by Difficulty</button>
          </div>
        </div>
      </div>

      {/* Menu Button */}
      <button
        onClick={() => setMenuOpen(!menuOpen)}
        className="fixed left-4 top-4 z-50 p-2 bg-gray-900 rounded hover:bg-gray-800 border border-gray-700"
      >
        <Menu size={16} />
      </button>

      {/* Main Content */}
      <div className="flex-1 bg-black">
        <div className="ml-16 w-full overflow-x-auto">
          <table className="w-full border-collapse border border-gray-800">
            <thead>
              <tr className="bg-black border-b border-gray-800">
                <th className="text-left px-2 py-3 text-sm font-normal text-gray-500 w-8 border-r border-gray-800"></th>
                <th className="text-left px-6 py-3 text-sm font-normal text-gray-500 w-32 border-r border-gray-800">Status</th>
                <th className="text-left px-4 py-3 text-sm font-normal text-gray-500 w-12 border-r border-gray-800">No</th>
                <th className="text-left px-4 py-3 text-sm font-normal text-gray-500 border-r border-gray-800">Task name</th>
                <th className="text-left px-4 py-3 text-sm font-normal text-gray-500 w-12 border-r border-gray-800">URL</th>
                <th className="text-left px-4 py-3 text-sm font-normal text-gray-500 w-36 border-r border-gray-800">Difficulty</th>
                <th className="text-left px-4 py-3 text-sm font-normal text-gray-500 w-36 border-r border-gray-800">Pattern</th>
                <th className="text-left px-4 py-3 text-sm font-normal text-gray-500">Approach</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((task, index) => {
                const currentIndex = currentApproachIndex[task.id] || 0
                const currentApproach = task.approaches[currentIndex]
                
                return (
                  <tr 
                    key={task.id} 
                    className="border-b border-gray-800 hover:bg-gray-950/50 align-top"
                    onDragOver={handleDragOver}
                    onDrop={(e) => handleDrop(e, task)}
                  >
                    <td className="px-2 py-4 align-top border-r border-gray-800">
                      <div 
                        draggable
                        onDragStart={(e) => handleDragStart(e, task)}
                        className="cursor-move p-1 rounded hover:bg-gray-800"
                      >
                        <GripVertical size={16} className="text-gray-600" />
                      </div>
                    </td>

                    <td className="px-6 py-4 align-top border-r border-gray-800">
                      <div
                        className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium cursor-pointer text-white ${getStatusColor(task.status)}`}
                        onClick={(e) => handleDropdownClick(e, `status-${task.id}`)}
                      >
                        {task.status}
                      </div>
                    </td>

                    <td className="px-4 py-4 text-gray-500 text-sm align-top border-r border-gray-800">{index + 1}</td>

                    <td className="px-4 py-4 max-w-xs align-top border-r border-gray-800">
                      {editingCell?.taskId === task.id && editingCell?.field === 'name' ? (
                        <input
                          type="text"
                          value={task.name}
                          onChange={(e) => handleCellEdit(task.id, 'name', e.target.value)}
                          onBlur={() => setEditingCell(null)}
                          onKeyDown={(e) => e.key === 'Enter' && setEditingCell(null)}
                          className="bg-transparent border-none outline-none w-full text-white text-sm"
                          autoFocus
                        />
                      ) : (
                        <div
                          onClick={() => setEditingCell({ taskId: task.id, field: 'name' })}
                          className="cursor-text text-white hover:text-gray-300 truncate"
                        >
                          {task.name || 'Click to edit'}
                        </div>
                      )}
                    </td>

                    <td className="px-4 py-4 align-top border-r border-gray-800">
                      {editingCell?.taskId === task.id && editingCell?.field === 'url' ? (
                        <input
                          type="text"
                          value={task.url}
                          onChange={(e) => handleCellEdit(task.id, 'url', e.target.value)}
                          onBlur={() => setEditingCell(null)}
                          onKeyDown={(e) => handleUrlKeyPress(e, task.id)}
                          className="bg-transparent border-none outline-none w-full text-blue-400 text-sm"
                          autoFocus
                        />
                      ) : (
                        <div className="flex items-center gap-2">
                          {task.url ? (
                            <a
                              href={task.url.startsWith('http') ? task.url : `https://${task.url}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-400 hover:text-blue-300 flex items-center gap-1"
                              title={task.url}
                            >
                              <ExternalLink size={16} />
                            </a>
                          ) : (
                            <div
                              onClick={() => setEditingCell({ taskId: task.id, field: 'url' })}
                              className="cursor-text text-gray-600 text-sm"
                            >
                              Add URL
                            </div>
                          )}
                        </div>
                      )}
                    </td>

                    <td className="px-4 py-4 align-top border-r border-gray-800">
                      <div
                        className={`inline-flex items-center px-3 py-1 rounded text-xs font-medium cursor-pointer text-white ${getDifficultyColor(task.difficulty)}`}
                        onClick={(e) => handleDropdownClick(e, `difficulty-${task.id}`)}
                      >
                        {task.difficulty}
                      </div>
                    </td>

                    <td className="px-4 py-4 align-top border-r border-gray-800">
                      <div
                        className={`inline-flex items-center px-3 py-1 rounded text-xs font-medium cursor-pointer text-white ${getPatternColor(task.pattern)}`}
                        onClick={(e) => handleDropdownClick(e, `pattern-${task.id}`)}
                      >
                        {task.pattern}
                      </div>
                    </td>

                    <td className="px-4 py-4 align-top">
                      {task.approaches.length > 0 ? (
                        <div className="space-y-2">
                          <div className="flex justify-between items-center mb-2">
                            <span className="text-gray-400 text-xs font-sans">{currentApproach.title}</span>
                            <div className="flex items-center gap-2">
                              {task.approaches.length > 1 && (
                                <>
                                  <button
                                    onClick={() => prevApproach(task.id, task.approaches.length)}
                                    className="text-gray-500 hover:text-white"
                                  >
                                    <ChevronLeft size={14} />
                                  </button>
                                  <span className="text-xs text-gray-500">
                                    {currentIndex + 1}/{task.approaches.length}
                                  </span>
                                  <button
                                    onClick={() => nextApproach(task.id, task.approaches.length)}
                                    className="text-gray-500 hover:text-white"
                                  >
                                    <ChevronRight size={14} />
                                  </button>
                                </>
                              )}
                              <button
                                onClick={() => addNewApproach(task.id)}
                                className="text-green-400 hover:text-green-300 ml-2"
                              >
                                <Plus size={12} />
                              </button>
                              <button
                                onClick={() => deleteApproach(task.id, currentApproach.id)}
                                className="text-red-400 hover:text-red-300 ml-1"
                              >
                                <Trash2 size={12} />
                              </button>
                            </div>
                          </div>
                          <div onClick={() => editApproach(task.id, currentApproach)} className="cursor-pointer">
                            <CodeBlock code={currentApproach.code} language="python" />
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <div className="text-gray-600 text-xs">No approach</div>
                          <button
                            onClick={() => addNewApproach(task.id)}
                            className="text-green-400 hover:text-green-300"
                          >
                            <Plus size={12} />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        <div className="ml-16 px-6 py-3 border-t border-gray-800 flex justify-between items-center bg-black w-full">
          <button onClick={addNewTask} className="flex items-center gap-2 text-gray-500 hover:text-white text-sm">
            <Plus size={16} />
            New task
          </button>
          <div />
        </div>

        {dropdownOpen && (
          <DropdownSelect
            options={
              dropdownOpen.id.includes('status') ? customOptions.statuses :
              dropdownOpen.id.includes('difficulty') ? customOptions.difficulties :
              customOptions.patterns
            }
            fieldKey={
              dropdownOpen.id.includes('status') ? 'statuses' :
              dropdownOpen.id.includes('difficulty') ? 'difficulties' :
              'patterns'
            }
            field={
              dropdownOpen.id.includes('status') ? 'status' :
              dropdownOpen.id.includes('difficulty') ? 'difficulty' :
              'pattern'
            }
            taskId={parseInt(dropdownOpen.id.split('-')[1])}
            position={dropdownOpen.position}
          />
        )}

        {approachEditor.open && (
          <div className="fixed inset-0 z-[10000] flex items-center justify-center">
            <div className="absolute inset-0 bg-black/90" onClick={closeApproachEditor} />
            <div className="relative bg-black border border-gray-800 rounded-lg shadow-2xl w-[min(900px,95%)] p-4 z-[10001]">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="text-sm text-gray-200">
                    {approachEditor.approachId ? 'Edit Approach' : 'Add New Approach'}
                  </div>
                  <input
                    type="text"
                    placeholder="Approach title..."
                    value={approachEditor.title}
                    onChange={(e) => setApproachEditor(prev => ({ ...prev, title: e.target.value }))}
                    className="px-2 py-1 bg-gray-950 text-white text-xs rounded border border-gray-800 outline-none"
                  />
                  <select
                    value={approachEditor.language}
                    onChange={(e) => setApproachEditor(prev => ({ ...prev, language: e.target.value }))}
                    className="px-2 py-1 bg-gray-950 text-white text-xs rounded border border-gray-800"
                  >
                    {languages.map(lang => (
                      <option key={lang} value={lang}>{lang}</option>
                    ))}
                  </select>
                  <button
                    onClick={insertSnippet}
                    className="px-2 py-1 text-xs rounded bg-blue-600 hover:bg-blue-700"
                  >
                    Insert Snippet
                  </button>
                </div>
                <button onClick={closeApproachEditor} className="p-1 rounded hover:bg-gray-900">
                  <X size={16} />
                </button>
              </div>

              <div className="relative bg-black rounded border border-gray-800">
                <div className="flex">
                  <div className="bg-gray-950 px-3 py-3 text-gray-500 text-xs font-mono select-none border-r border-gray-800 min-w-[3rem]">
                    {approachEditor.code.split('\n').map((_, i) => (
                      <div key={i} className="text-right leading-5 h-5">{i + 1}</div>
                    ))}
                  </div>
                  <textarea
                    value={approachEditor.code}
                    onChange={(e) => setApproachEditor(prev => ({ ...prev, code: e.target.value }))}
                    className="flex-1 h-[420px] bg-transparent text-white font-mono text-sm p-3 resize-none focus:outline-none leading-5"
                    placeholder="Write your approach here..."
                    style={{
                      color: '#ffffff',
                      fontFamily: 'Consolas, Monaco, "Courier New", monospace',
                      tabSize: 4
                    }}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 mt-3">
                <button onClick={closeApproachEditor} className="px-3 py-1 text-sm rounded bg-gray-950 border border-gray-800 hover:bg-gray-900 text-white">Cancel</button>
                <button onClick={saveApproach} className="px-3 py-1 text-sm rounded bg-blue-600 hover:bg-blue-700 text-white">Save</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
import React, { useState, useEffect, useRef } from "react";
import { apiClient } from "@/api/apiClient.js";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectItem } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Plus, TrendingUp, TrendingDown, Wand2, Upload, Loader2, ArrowRightLeft, Trash2 } from "lucide-react";
import { format } from "date-fns";
import { extractTransactionsFromImage } from "@/lib/ai.js";
import { fetchRates, convertCurrency } from "@/lib/currency.js";

const categoryColors = {
  groceries: "bg-green-100 text-green-800 border-green-200",
  dining: "bg-orange-100 text-orange-800 border-orange-200",
  transportation: "bg-blue-100 text-blue-800 border-blue-200",
  entertainment: "bg-purple-100 text-purple-800 border-purple-200",
  shopping: "bg-pink-100 text-pink-800 border-pink-200",
  utilities: "bg-teal-100 text-teal-800 border-teal-200",
  rent_mortgage: "bg-red-100 text-red-800 border-red-200",
  healthcare: "bg-cyan-100 text-cyan-800 border-cyan-200",
  insurance: "bg-indigo-100 text-indigo-800 border-indigo-200",
  education: "bg-lime-100 text-lime-800 border-lime-200",
  income: "bg-emerald-100 text-emerald-800 border-emerald-200",
  savings: "bg-blue-100 text-blue-800 border-blue-200",
  other: "bg-slate-100 text-slate-800 border-slate-200",
};

export default function Transactions() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSmartImportOpen, setIsSmartImportOpen] = useState(false);
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  
  const [apiKey, setApiKey] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [extractedTransactions, setExtractedTransactions] = useState([]);
  
  const queryClient = useQueryClient();
  const fileInputRef = useRef(null);
  
  const envApiKey = import.meta.env.VITE_GEMINI_API_KEY;

  useEffect(() => {
    if (envApiKey) {
      setApiKey(envApiKey);
    } else {
      const savedKey = localStorage.getItem('gemini_api_key');
      if (savedKey) setApiKey(savedKey);
    }
  }, [envApiKey]);

  const saveApiKey = (key) => {
    setApiKey(key);
    localStorage.setItem('gemini_api_key', key);
  };

  const { data: accounts = [] } = useQuery({
    queryKey: ['accounts'],
    queryFn: () => apiClient.entities.Account.list(),
  });

  const { data: transactions = [], isLoading } = useQuery({
    queryKey: ['transactions'],
    queryFn: () => apiClient.entities.Transaction.list(),
  });

  const { data: rates = null } = useQuery({
    queryKey: ['rates'],
    queryFn: () => fetchRates('USD'),
  });

  const [formData, setFormData] = useState({
    account_id: '', 
    currency: 'USD',
    description: '', 
    amount: '', 
    category: 'other', 
    date: format(new Date(), 'yyyy-MM-dd'), 
    notes: '',
  });

  const selectedAccount = accounts.find(acc => acc.id == formData.account_id);
  const isCrossCurrency = selectedAccount && formData.currency && selectedAccount.currency !== formData.currency;
  const parsedAmount = parseFloat(formData.amount) || 0;
  const convertedAmount = isCrossCurrency 
    ? convertCurrency(parsedAmount, formData.currency, selectedAccount.currency, rates)
    : parsedAmount;
  
  const resetForm = () => {
    const defaultAcc = accounts[0];
    setFormData({ 
      account_id: defaultAcc ? defaultAcc.id : '', 
      currency: defaultAcc ? defaultAcc.currency : 'USD',
      description: '', 
      amount: '', 
      category: 'other', 
      date: format(new Date(), 'yyyy-MM-dd'), 
      notes: '' 
    });
  };

  const updateAccountMutation = useMutation({
    mutationFn: ({ id, data }) => apiClient.entities.Account.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['accounts'] });
    },
    onError: (error) => {
      console.error("Failed to update account balance:", error);
    }
  });

  const createMutation = useMutation({
    mutationFn: (data) => apiClient.entities.Transaction.create(data),
    onSuccess: (newTransactionData) => {
      const newTransaction = newTransactionData[0];
      const accountToUpdate = accounts.find(acc => acc.id == newTransaction.account_id);

      if (accountToUpdate) {
        const newBalance = accountToUpdate.balance + newTransaction.amount;
        updateAccountMutation.mutate({
          id: accountToUpdate.id,
          data: { balance: newBalance }
        });
      }

      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      setIsDialogOpen(false);
      resetForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (transaction) => {
      await apiClient.entities.Transaction.remove(transaction.id);
      const account = accounts.find(a => a.id == transaction.account_id);
      if (account) {
        const restoredBalance = account.balance - transaction.amount;
        await apiClient.entities.Account.update(account.id, { balance: restoredBalance });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['accounts'] });
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedAccount) return;

    const rawAmt = parseFloat(formData.amount);
    const finalAmtInAccountCurrency = isCrossCurrency
      ? convertCurrency(rawAmt, formData.currency, selectedAccount.currency, rates)
      : rawAmt;

    let autoNotes = formData.notes;
    if (isCrossCurrency) {
      const rateInfo = (formData.currency === 'USD' && selectedAccount.currency === 'AED') || (formData.currency === 'AED' && selectedAccount.currency === 'USD')
        ? 'Rate: 1 USD = 3.76 AED'
        : `Rate: ${formData.currency} -> ${selectedAccount.currency}`;
      const notePrefix = `Spent ${formData.currency} ${Math.abs(rawAmt).toFixed(2)} (${rateInfo})`;
      autoNotes = formData.notes ? `${notePrefix} | ${formData.notes}` : notePrefix;
    }

    createMutation.mutate({
      account_id: formData.account_id,
      description: formData.description,
      amount: finalAmtInAccountCurrency,
      original_amount: rawAmt,
      original_currency: formData.currency,
      category: formData.category,
      date: formData.date,
      notes: autoNotes,
    });
  };

  // --- SMART IMPORT LOGIC ---
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!apiKey) {
      alert("Please provide your Gemini API key first.");
      return;
    }

    setIsAnalyzing(true);
    
    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64Data = reader.result.split(',')[1];
        
        try {
          const results = await extractTransactionsFromImage(base64Data, file.type, apiKey);
          
          // Pre-map to accounts based on currency or fallback to first account
          const mappedResults = results.map((tx, index) => {
            const matchingAccount = accounts.find(a => a.currency === tx.currency) || accounts[0];
            return {
              ...tx,
              id: `temp-${index}`,
              currency: tx.currency || 'USD',
              account_id: matchingAccount ? matchingAccount.id : '',
              date: tx.date || format(new Date(), 'yyyy-MM-dd'),
              category: tx.category || 'other'
            };
          });
          
          setExtractedTransactions(mappedResults);
          setIsSmartImportOpen(false);
          setIsReviewOpen(true);
        } catch (error) {
          alert(`Failed to analyze image: ${error.message}`);
        } finally {
          setIsAnalyzing(false);
          if(fileInputRef.current) fileInputRef.current.value = '';
        }
      };
      reader.readAsDataURL(file);
    } catch (err) {
      setIsAnalyzing(false);
    }
  };

  const handleUpdateExtractedTx = (index, field, value) => {
    const newTxs = [...extractedTransactions];
    newTxs[index] = { ...newTxs[index], [field]: value };
    setExtractedTransactions(newTxs);
  };

  const handleRemoveExtractedTx = (index) => {
    const newTxs = [...extractedTransactions];
    newTxs.splice(index, 1);
    setExtractedTransactions(newTxs);
  };

  const handleConfirmImport = async () => {
    for (const tx of extractedTransactions) {
      if (!tx.account_id) continue;
      
      const targetAcc = accounts.find(a => a.id == tx.account_id);
      const rawAmt = parseFloat(tx.amount);
      const isDiffCurrency = targetAcc && tx.currency && targetAcc.currency !== tx.currency;
      
      const finalAmtInAccCurrency = isDiffCurrency
        ? convertCurrency(rawAmt, tx.currency, targetAcc.currency, rates)
        : rawAmt;

      let importNotes = "Imported via AI";
      if (isDiffCurrency) {
        importNotes += ` (Spent ${tx.currency} ${Math.abs(rawAmt).toFixed(2)} @ 3.76 AED/USD)`;
      }

      const txData = {
        account_id: tx.account_id,
        description: tx.description,
        amount: finalAmtInAccCurrency,
        original_amount: rawAmt,
        original_currency: tx.currency,
        category: tx.category,
        date: tx.date,
        notes: importNotes
      };
      
      await new Promise(resolve => {
        apiClient.entities.Transaction.create(txData).then((res) => {
          if (targetAcc) {
             const newBalance = targetAcc.balance + finalAmtInAccCurrency;
             apiClient.entities.Account.update(targetAcc.id, { balance: newBalance }).then(resolve);
          } else {
             resolve();
          }
        });
      });
    }
    
    queryClient.invalidateQueries({ queryKey: ['transactions'] });
    queryClient.invalidateQueries({ queryKey: ['accounts'] });
    setIsReviewOpen(false);
    setExtractedTransactions([]);
  };

  return (
    <div className="p-4 md:p-8 min-h-screen">
      <div className="max-w-5xl mx-auto">
        <div className="flex justify-between items-start mb-8">
          <div>
            <h1 className="text-4xl font-bold text-slate-900 mb-2">Transactions</h1>
            <p className="text-slate-600">Track all your income and expenses with automatic multi-currency conversion</p>
          </div>
          <div className="flex gap-3">
            <Button
              className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 shadow-md transition-all"
              onClick={() => setIsSmartImportOpen(true)}
            >
              <Wand2 className="w-4 h-4 mr-2" />
              Smart Import
            </Button>
            <Button
              className="bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 shadow-md transition-all"
              onClick={() => {
                resetForm();
                setIsDialogOpen(true);
              }}
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Manual
            </Button>
          </div>
        </div>

        {/* --- MANUAL ADD DIALOG --- */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogContent className="sm:max-w-[450px]">
              <DialogHeader>
                <DialogTitle>Add New Transaction</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4 pt-4">
                <div>
                  <Label htmlFor="account_id">Account</Label>
                  <Select
                    id="account_id"
                    value={formData.account_id}
                    onChange={(e) => {
                      const accId = e.target.value;
                      const acc = accounts.find(a => a.id == accId);
                      setFormData({ 
                        ...formData, 
                        account_id: accId, 
                        currency: acc ? acc.currency : formData.currency 
                      });
                    }}
                    required
                  >
                    <option value="" disabled>Select account</option>
                    {accounts.map((acc) => (
                      <SelectItem key={acc.id} value={acc.id}>{acc.name} ({acc.currency})</SelectItem>
                    ))}
                  </Select>
                </div>

                <div>
                  <Label htmlFor="description">Description</Label>
                  <Input id="description" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} required />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-2">
                    <Label htmlFor="amount">Amount (negative for expenses)</Label>
                    <Input id="amount" type="number" step="0.01" value={formData.amount} onChange={(e) => setFormData({ ...formData, amount: e.target.value })} required />
                  </div>
                  <div>
                    <Label htmlFor="currency">Currency</Label>
                    <Select
                      id="currency"
                      value={formData.currency}
                      onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                    >
                      <SelectItem value="USD">USD ($)</SelectItem>
                      <SelectItem value="AED">AED (د.إ)</SelectItem>
                      <SelectItem value="EUR">EUR (€)</SelectItem>
                      <SelectItem value="GBP">GBP (£)</SelectItem>
                      <SelectItem value="JPY">JPY (¥)</SelectItem>
                      <SelectItem value="CAD">CAD ($)</SelectItem>
                      <SelectItem value="AUD">AUD ($)</SelectItem>
                    </Select>
                  </div>
                </div>

                {/* --- LIVE CONVERSION PREVIEW BADGE --- */}
                {isCrossCurrency && formData.amount && (
                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 text-xs flex items-center gap-2">
                    <ArrowRightLeft className="w-4 h-4 text-amber-600 flex-shrink-0" />
                    <div>
                      <p className="font-semibold">Auto-Converting to {selectedAccount.currency}</p>
                      <p>
                        {formData.currency} {Math.abs(parsedAmount).toFixed(2)} ➔{' '}
                        <strong className="text-amber-900">{selectedAccount.currency} {Math.abs(convertedAmount).toFixed(2)}</strong>
                        {' '}(Rate: 1 USD = 3.76 AED)
                      </p>
                    </div>
                  </div>
                )}

                <div>
                  <Label htmlFor="category">Category</Label>
                  <Select
                    id="category"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  >
                    {Object.keys(categoryColors).map(cat => (
                      <SelectItem key={cat} value={cat}>{cat.replace(/_/g, ' ')}</SelectItem>
                    ))}
                  </Select>
                </div>

                <div>
                  <Label htmlFor="date">Date</Label>
                  <Input id="date" type="date" value={formData.date} onChange={(e) => setFormData({ ...formData, date: e.target.value })} required />
                </div>

                <div>
                  <Label htmlFor="notes">Notes (optional)</Label>
                  <Textarea id="notes" value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} />
                </div>

                <div className="flex gap-3 pt-4">
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)} className="flex-1">Cancel</Button>
                  <Button type="submit" className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-600">Save Transaction</Button>
                </div>
              </form>
            </DialogContent>
        </Dialog>

        {/* --- SMART IMPORT DIALOG --- */}
        <Dialog open={isSmartImportOpen} onOpenChange={setIsSmartImportOpen}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Smart Import with AI</DialogTitle>
              <p className="text-sm text-slate-500">Upload a screenshot of notes or receipts and the AI will extract the transactions.</p>
            </DialogHeader>
            <div className="space-y-6 pt-4">
              {!envApiKey && (
                <div>
                  <Label htmlFor="api_key" className="flex items-center justify-between">
                    Gemini API Key
                    <span className="text-[10px] text-slate-400 font-normal">Stored locally</span>
                  </Label>
                  <Input 
                    id="api_key" 
                    type="password" 
                    placeholder="AIzaSy..." 
                    value={apiKey} 
                    onChange={(e) => saveApiKey(e.target.value)} 
                    className="mt-1"
                  />
                </div>
              )}

              <div 
                className={`border-2 border-dashed rounded-xl p-8 text-center transition-all ${isAnalyzing ? 'border-indigo-300 bg-indigo-50' : 'border-slate-300 hover:border-indigo-400 hover:bg-indigo-50/50 cursor-pointer'}`}
                onClick={() => !isAnalyzing && fileInputRef.current?.click()}
              >
                {isAnalyzing ? (
                  <div className="flex flex-col items-center justify-center space-y-3">
                    <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
                    <p className="text-sm font-medium text-indigo-900">Analyzing Document...</p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center space-y-3">
                    <div className="p-3 bg-indigo-100 rounded-full text-indigo-600">
                      <Upload className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-900">Click to upload image</p>
                      <p className="text-xs text-slate-500 mt-1">PNG, JPG up to 5MB</p>
                    </div>
                  </div>
                )}
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  accept="image/png, image/jpeg, image/webp" 
                  onChange={handleFileUpload}
                  disabled={isAnalyzing}
                />
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* --- REVIEW IMPORT DIALOG --- */}
        <Dialog open={isReviewOpen} onOpenChange={setIsReviewOpen}>
          <DialogContent className="max-w-4xl max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Review Transactions</DialogTitle>
              <p className="text-sm text-slate-500">The AI found {extractedTransactions.length} transactions. Assign them to your accounts for automatic conversion.</p>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              {extractedTransactions.length === 0 ? (
                <p className="text-center text-slate-500 py-8">No transactions could be identified in the image.</p>
              ) : (
                extractedTransactions.map((tx, index) => {
                  const targetAcc = accounts.find(a => a.id == tx.account_id);
                  const isDiffCurr = targetAcc && tx.currency && targetAcc.currency !== tx.currency;
                  const convertedPreview = isDiffCurr 
                    ? convertCurrency(parseFloat(tx.amount) || 0, tx.currency, targetAcc.currency, rates)
                    : parseFloat(tx.amount) || 0;

                  return (
                    <div key={tx.id} className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col gap-3">
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3 flex-1 w-full items-center">
                        <div className="lg:col-span-2">
                          <Label className="text-xs text-slate-500 mb-1">Description</Label>
                          <Input value={tx.description} onChange={(e) => handleUpdateExtractedTx(index, 'description', e.target.value)} />
                        </div>
                        <div>
                          <Label className="text-xs text-slate-500 mb-1">Amount & Currency</Label>
                          <div className="flex gap-1">
                            <Input type="number" step="0.01" value={tx.amount} onChange={(e) => handleUpdateExtractedTx(index, 'amount', e.target.value)} />
                            <Select value={tx.currency || 'USD'} onChange={(e) => handleUpdateExtractedTx(index, 'currency', e.target.value)} className="w-24">
                              <SelectItem value="USD">USD</SelectItem>
                              <SelectItem value="AED">AED</SelectItem>
                              <SelectItem value="EUR">EUR</SelectItem>
                              <SelectItem value="GBP">GBP</SelectItem>
                              <SelectItem value="JPY">JPY</SelectItem>
                              <SelectItem value="CAD">CAD</SelectItem>
                              <SelectItem value="AUD">AUD</SelectItem>
                            </Select>
                          </div>
                        </div>
                        <div>
                          <Label className="text-xs text-slate-500 mb-1">Account</Label>
                          <Select value={tx.account_id} onChange={(e) => handleUpdateExtractedTx(index, 'account_id', e.target.value)}>
                            <option value="" disabled>Select Account</option>
                            {accounts.map(acc => (
                              <SelectItem key={acc.id} value={acc.id}>{acc.name} ({acc.currency})</SelectItem>
                            ))}
                          </Select>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <Label className="text-xs text-slate-500 mb-1">Date</Label>
                            <Input type="date" value={tx.date} onChange={(e) => handleUpdateExtractedTx(index, 'date', e.target.value)} />
                          </div>
                          <Button variant="ghost" className="text-rose-500 hover:text-rose-700 hover:bg-rose-50 px-2 mt-4" onClick={() => handleRemoveExtractedTx(index)}>Remove</Button>
                        </div>
                      </div>

                      {/* --- CONVERSION PREVIEW IN REVIEW ITEM --- */}
                      {isDiffCurr && targetAcc && (
                        <div className="text-xs bg-indigo-50 border border-indigo-100 text-indigo-900 px-3 py-1.5 rounded-lg flex items-center gap-2">
                          <ArrowRightLeft className="w-3.5 h-3.5 text-indigo-600" />
                          <span>Will convert {tx.currency} {Math.abs(parseFloat(tx.amount) || 0).toFixed(2)} ➔ <strong>{targetAcc.currency} {Math.abs(convertedPreview).toFixed(2)}</strong> on {targetAcc.name} (Rate: 3.76 AED/USD)</span>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
            <div className="flex justify-end gap-3 pt-4 border-t mt-4">
              <Button variant="outline" onClick={() => setIsReviewOpen(false)}>Cancel</Button>
              <Button onClick={handleConfirmImport} disabled={extractedTransactions.length === 0} className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700">
                Confirm & Import All
              </Button>
            </div>
          </DialogContent>
        </Dialog>
        
        {/* --- TRANSACTIONS LIST --- */}
        {isLoading ? (
          <div className="space-y-4">{[1, 2, 3, 4, 5].map((i) => <div key={i} className="h-24 bg-slate-200 animate-pulse rounded-xl" />)}</div>
        ) : transactions.length === 0 ? (
          <Card className="border-2 border-dashed border-slate-300 bg-white/80">
            <CardContent className="text-center py-12">
              <Plus className="w-16 h-16 mx-auto text-slate-400 mb-4" />
              <p className="text-slate-600 mb-2">No transactions yet</p>
              <p className="text-sm text-slate-500">Add your first transaction to start tracking</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {transactions.map((transaction) => {
              const account = accounts.find(a => a.id == transaction.account_id);
              const isIncome = transaction.amount > 0;
              const hasOriginalInfo = transaction.original_currency && transaction.original_currency !== account?.currency;

              return (
                <Card key={transaction.id} className="border-slate-200 bg-white/80 backdrop-blur-sm hover:shadow-md transition-all duration-200">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className={`p-3 rounded-xl ${isIncome ? 'bg-emerald-100' : 'bg-rose-100'}`}>
                          {isIncome ? (<TrendingUp className="w-5 h-5 text-emerald-600" />) : (<TrendingDown className="w-5 h-5 text-rose-600" />)}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900">{transaction.description}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <p className="text-sm text-slate-500">{format(new Date(transaction.date), 'MMM d, yyyy')}</p>
                            <span className="text-slate-300">•</span>
                            <p className="text-sm text-slate-500">{account?.name || 'Unknown Account'}</p>
                          </div>
                          {transaction.notes && (<p className="text-xs text-slate-400 mt-1">{transaction.notes}</p>)}
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className={`text-2xl font-bold ${isIncome ? 'text-emerald-600' : 'text-rose-600'}`}>
                            {isIncome ? '+' : '-'}{account?.currency || 'USD'} {Math.abs(transaction.amount).toFixed(2)}
                          </p>
                          {hasOriginalInfo && (
                            <div className="text-xs text-amber-700 font-medium mt-1">
                              Original: {transaction.original_currency} {Math.abs(transaction.original_amount).toFixed(2)}
                            </div>
                          )}
                          <Badge variant="outline" className={`mt-2 ${categoryColors[transaction.category]}`}>{transaction.category.replace(/_/g, ' ')}</Badge>
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-slate-400 hover:text-rose-600 hover:bg-rose-50 p-2 h-9 w-9 rounded-lg transition-colors"
                          onClick={() => {
                            if (window.confirm(`Are you sure you want to delete "${transaction.description}"? This will automatically restore your account balance.`)) {
                              deleteMutation.mutate(transaction);
                            }
                          }}
                          title="Delete transaction"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
